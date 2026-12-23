// Turn a theme's TOML into the CSS custom properties the stylesheets read. Port of build.py:
// same validation, same messages, same CSS byte for byte (tests/golden holds the Python output).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseToml } from 'smol-toml';
import { contrast, luminance, mix, CONTRAST, STATE_FLOOR, STATE_MARGIN, SYNTAX_FLOOR, VOICE_FLOOR } from './contrast.js';
import {
  BLENDS,
  LOUD,
  LOUD_GROUNDS,
  LOUD_MIX,
  PALETTE,
  SIDED,
  PREFIX,
  SCHEMA,
  SCHEME_DEFAULTS,
  SIZES,
  SLANTS,
  SPACES,
  SYNTAX,
  VOICE_MIX,
  VOICES,
} from './schema.js';

/** @typedef {import('../types.js').Theme} Theme */

// Resolved by path, not `new URL()`, so a bundler leaves it alone; src/tokens and dist/ssr sit
// at the same depth below the package root.
export const THEMES_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'themes');

const HEX = /^#[0-9a-f]{6}$/;
const SCHEME_NAME = /^[a-z]+$/;
const LEN = /^-?\d*\.?\d+(px|rem|em|ch|vw|vh|%)?$/;
const PAIR = Object.freeze(['light', 'dark']);

export class ThemeError extends Error {}

/**
 * Python's `repr` for the values a theme file can hold, so messages match the old ones.
 * @param {unknown} value
 */
function repr(value) {
  if (typeof value === 'string') {
    return value.includes("'") && !value.includes('"') ? `"${value}"` : `'${value.replace(/'/g, "\\'")}'`;
  }
  if (typeof value === 'boolean') return value ? 'True' : 'False';
  if (value === null || value === undefined) return 'None';
  return String(value);
}

/**
 * Python's `format(x, '.4g')`: four significant digits, trailing zeros dropped, exact ties to
 * even (1.5625 is 1.562, where toFixed would say 1.563).
 * @param {number} x
 */
export function general(x) {
  const precision = 4;
  if (x === 0) return '0';
  const sign = x < 0 ? '-' : '';
  // Twenty digits is enough to see an exact tie: a double that ties at four digits terminates
  // well before that, and a neighbour of one shows its 2e-16 difference.
  const [mantissa, e] = Math.abs(x).toExponential(19).split('e');
  let exponent = Number(e);
  const digits = mantissa.replace('.', '');
  let n = Number(digits.slice(0, precision));
  const rest = digits.slice(precision);
  if (/^50*$/.test(rest)) n += n % 2;
  else if (rest[0] >= '5') n += 1;
  let kept = String(n);
  if (kept.length > precision) {
    kept = kept.slice(0, precision);
    exponent += 1;
  }
  const strip = (/** @type {string} */ s) => (s.includes('.') ? s.replace(/\.?0+$/, '') : s);
  if (exponent < -4 || exponent >= precision) {
    const esign = exponent < 0 ? '-' : '+';
    return `${sign}${strip(kept[0] + '.' + kept.slice(1))}e${esign}${String(Math.abs(exponent)).padStart(2, '0')}`;
  }
  if (exponent < 0) return sign + strip('0.' + '0'.repeat(-exponent - 1) + kept);
  return sign + strip(kept.slice(0, exponent + 1) + '.' + kept.slice(exponent + 1));
}

/**
 * @param {string} where
 * @param {string} key
 * @param {import('./schema.js').Kind} kind
 * @param {unknown} value
 */
function checkValue(where, key, kind, value) {
  if (kind === 'str' && typeof value !== 'string') {
    throw new ThemeError(`${where}.${key}: expected a string`);
  } else if (kind === 'int' && !(typeof value === 'number' && Number.isInteger(value))) {
    throw new ThemeError(`${where}.${key}: expected an integer`);
  } else if (kind === 'num' && typeof value !== 'number') {
    throw new ThemeError(`${where}.${key}: expected a number`);
  } else if (kind === 'len') {
    if (typeof value !== 'string' || !LEN.test(value)) {
      throw new ThemeError(`${where}.${key}: expected a CSS length, got ${repr(value)}`);
    }
  } else if (kind === 'scheme' && !SCHEME_DEFAULTS.includes(/** @type {string} */ (value))) {
    throw new ThemeError(`${where}.${key}: expected system, light or dark`);
  } else if (kind === 'slant' && !SLANTS.includes(/** @type {string} */ (value))) {
    throw new ThemeError(`${where}.${key}: expected normal or italic`);
  } else if (kind === 'fraction' && !(typeof value === 'number' && value >= 0 && value <= 1)) {
    throw new ThemeError(`${where}.${key}: expected a number from 0 to 1`);
  } else if (kind === 'blend' && !BLENDS.includes(/** @type {string} */ (value))) {
    throw new ThemeError(`${where}.${key}: expected a mix-blend-mode, got ${repr(value)}`);
  }
}

/**
 * @param {Record<string, unknown>} body
 * @param {Iterable<string>} allowed
 * @returns {string[]} keys of `body` outside `allowed`, sorted
 */
function extraKeys(body, allowed) {
  const ok = new Set(allowed);
  return Object.keys(body)
    .filter((key) => !ok.has(key))
    .sort();
}

/**
 * Every `<name>.toml` in `dirs`, by name. A name in two directories is an error: which one an
 * `extends` meant would depend on the order of a flag.
 * @param {string[]} dirs
 * @returns {Map<string, string>} name to file
 */
function index(dirs) {
  /** @type {Map<string, string>} */
  const found = new Map();
  for (const dir of dirs) {
    for (const name of fs.readdirSync(dir).filter((n) => n.endsWith('.toml')).sort()) {
      const stem = path.basename(name, '.toml');
      const file = path.join(dir, name);
      const other = found.get(stem);
      if (other !== undefined && path.resolve(other) !== path.resolve(file)) {
        throw new ThemeError(`theme ${repr(stem)} is in both ${other} and ${file}`);
      }
      found.set(stem, file);
    }
  }
  return found;
}

/**
 * `over` laid on `base`, table by table; a value, array included, replaces the base's.
 * @param {Record<string, unknown>} base
 * @param {Record<string, unknown>} over
 * @returns {Record<string, unknown>}
 */
function merge(base, over) {
  const out = { ...base };
  for (const [key, value] of Object.entries(over)) {
    const under = out[key];
    const table = (/** @type {unknown} */ v) => typeof v === 'object' && v !== null && !Array.isArray(v);
    out[key] =
      table(under) && table(value)
        ? merge(/** @type {Record<string, unknown>} */ (under), /** @type {Record<string, unknown>} */ (value))
        : value;
  }
  return out;
}

/**
 * A theme file with its `extends` chain laid under it, unvalidated: the schema and the floors
 * judge the merged theme, since a child alone is never whole.
 * @param {string} file
 * @param {Map<string, string>} known name to file
 * @param {string[]} chain the names already on the way down, for the cycle message
 * @returns {Record<string, unknown>}
 */
function resolve(file, known, chain) {
  const own = /** @type {Record<string, unknown>} */ (parseToml(fs.readFileSync(file, 'utf8')));
  if (!('extends' in own)) return own;
  const { extends: parent, ...rest } = own;
  if (typeof parent !== 'string') throw new ThemeError('extends: expected a theme name');
  if (chain.includes(parent)) throw new ThemeError(`extends cycle: ${[...chain, parent].join(' -> ')}`);
  const parentFile = known.get(parent);
  if (parentFile === undefined) {
    throw new ThemeError(`extends ${repr(parent)}: no such theme; one of ${[...known.keys()].join(', ')}`);
  }
  return merge(resolve(parentFile, known, [...chain, parent]), rest);
}

/**
 * Parse and validate one theme file. Throws on the first problem, named by key.
 * @param {string} file path to `<name>.toml`
 * @param {string[]} [dirs] where an `extends` looks; without it, the file's own directory, then
 *   `themes/` for a name it lacks
 * @returns {Theme}
 */
export function load(file, dirs) {
  const known = dirs ? index(dirs) : new Map([...index([THEMES_DIR]), ...index([path.dirname(file)])]);
  const theme = /** @type {Record<string, Record<string, Record<string, unknown>>>} */ (
    resolve(file, known, [path.basename(file, '.toml')])
  );

  for (const section of extraKeys(theme, [...Object.keys(SCHEMA), 'palette', 'syntax', 'voice'])) {
    throw new ThemeError(`unknown section [${section}]`);
  }
  for (const [section, keys] of Object.entries(SCHEMA)) {
    if (!(section in theme)) throw new ThemeError(`missing section [${section}]`);
    const body = theme[section];
    for (const key of extraKeys(body, Object.keys(keys))) {
      throw new ThemeError(`unknown key ${section}.${key}`);
    }
    for (const [key, kind] of Object.entries(keys)) {
      if (!(key in body)) throw new ThemeError(`missing key ${section}.${key}`);
      checkValue(section, key, kind, body[key]);
    }
  }

  const palette = theme.palette ?? {};
  const syntax = theme.syntax ?? {};
  const voice = theme.voice ?? {};
  for (const scheme of PAIR) {
    if (!(scheme in palette)) throw new ThemeError(`missing section [palette.${scheme}]`);
  }
  const names = [...new Set([...Object.keys(palette), ...Object.keys(syntax), ...Object.keys(voice)])].sort();
  for (const scheme of names) {
    if (!SCHEME_NAME.test(scheme) || scheme === 'system') {
      throw new ThemeError(
        `scheme name ${repr(scheme)}: expected lowercase letters, not 'system'`,
      );
    }
    for (const [section, roles] of /** @type {const} */ ([
      ['palette', PALETTE],
      ['syntax', SYNTAX],
      ['voice', VOICES],
    ])) {
      const body = /** @type {Record<string, unknown> | undefined} */ (theme[section]?.[scheme]);
      if (body === undefined) throw new ThemeError(`missing section [${section}.${scheme}]`);
      for (const key of extraKeys(body, roles)) {
        throw new ThemeError(`unknown role ${section}.${scheme}.${key}`);
      }
      for (const key of roles) {
        if (!(key in body)) throw new ThemeError(`missing role ${section}.${scheme}.${key}`);
        if (typeof body[key] !== 'string' || !HEX.test(body[key])) {
          throw new ThemeError(
            `${section}.${scheme}.${key}: expected lowercase #rrggbb, got ${repr(body[key])}`,
          );
        }
      }
    }
  }

  const stem = path.basename(file, path.extname(file));
  const name = /** @type {string} */ (/** @type {unknown} */ (theme.meta.name));
  if (stem !== name) {
    throw new ThemeError(`meta.name is ${repr(name)}, file is ${path.basename(file)}`);
  }
  return /** @type {Theme} */ (/** @type {unknown} */ (theme));
}

/**
 * light and dark, then any extra scheme the theme declares, in file order.
 * @param {Theme} theme
 * @returns {string[]}
 */
export function schemes(theme) {
  return [...PAIR, ...Object.keys(theme.palette).filter((s) => !PAIR.includes(s))];
}

/**
 * The CSS color-scheme an extra scheme stands on: light when its ink is darker than its page.
 * Computed, so it cannot disagree with the palette it describes.
 * @param {Theme} theme
 * @param {string} scheme
 */
export function ground(theme, scheme) {
  const colours = theme.palette[scheme];
  return luminance(colours.bg) > luminance(colours.text) ? 'light' : 'dark';
}

/**
 * A voice's two tints: its hue mixed into the page and into the hairline.
 * @param {Theme} theme
 * @param {string} scheme
 * @param {string} key
 * @returns {{ ground: string, line: string }}
 */
export function voiceTint(theme, scheme, key) {
  const colours = theme.palette[scheme];
  const hue = theme.voice[scheme][key];
  return { ground: mix(colours.bg, hue, VOICE_MIX.ground), line: mix(colours.line, hue, VOICE_MIX.line) };
}

/**
 * The alpha, 0 to 255, of the block behind a state that needs someone: `LOUD_MIX`, or the most
 * every such word holds its floor and a margin on, on each ground where the bare word holds it. One
 * for all of them, so a warning never outshouts a failure.
 * @param {Theme} theme
 * @param {string} scheme
 * @returns {number}
 */
export function loudAlpha(theme, scheme) {
  const colours = theme.palette[scheme];
  const pairs = LOUD.flatMap((key) => LOUD_GROUNDS.map((on) => [colours[key], colours[on]])).filter(
    ([ink, on]) => contrast(ink, on) >= STATE_FLOOR,
  );
  const holds = (/** @type {number} */ alpha) =>
    pairs.every(([ink, on]) => contrast(ink, mix(on, ink, alpha / 255)) >= STATE_FLOOR + STATE_MARGIN);
  let alpha = Math.round(LOUD_MIX * 255);
  while (alpha > 0 && !holds(alpha)) alpha -= 1;
  return alpha;
}

/**
 * @param {Theme} theme
 * @returns {string[]} every pair under its floor, as messages
 */
export function checkContrast(theme) {
  const problems = [];
  for (const scheme of schemes(theme)) {
    const colours = theme.palette[scheme];
    const well = colours.raised;
    for (const role of SYNTAX) {
      const floor = role === 'comment' ? SYNTAX_FLOOR.comment : SYNTAX_FLOOR.other;
      const ratio = contrast(theme.syntax[scheme][role], well);
      if (ratio < floor) {
        problems.push(
          `${theme.meta.name}/${scheme}: syntax ${role} on raised is ${ratio.toFixed(2)}:1, floor is ${floor}:1`,
        );
      }
    }
    for (const key of VOICES) {
      const panel = voiceTint(theme, scheme, key).ground;
      for (const [ink, floor] of Object.entries(VOICE_FLOOR)) {
        const ratio = contrast(colours[ink], panel);
        if (ratio < floor) {
          problems.push(
            `${theme.meta.name}/${scheme}: ${ink} on voice ${key} is ${ratio.toFixed(2)}:1, floor is ${floor}:1`,
          );
        }
      }
    }
    for (const [fg, bg, floor] of CONTRAST) {
      const ratio = contrast(colours[fg], colours[bg]);
      if (ratio < floor) {
        problems.push(
          `${theme.meta.name}/${scheme}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1, floor is ${floor}:1`,
        );
      }
    }
  }
  return problems;
}

/**
 * @param {string} value a CSS length
 * @returns {[number, string]} number and unit
 */
function unit(value) {
  const match = /^(-?\d*\.?\d+)(.*)$/.exec(value);
  if (!match) throw new ThemeError(`not a length: ${repr(value)}`);
  return [Number(match[1]), match[2]];
}

/**
 * The tokens that do not change with the scheme.
 * @param {Theme} theme
 * @returns {string[]}
 */
function structure(theme) {
  const { font, type, space, shape } = theme;
  const out = [
    `${PREFIX}font-mono: ${font.mono};`,
    `${PREFIX}font-sans: ${font.sans};`,
    `${PREFIX}font-display: ${font.display};`,
    `${PREFIX}weight-text: ${font['weight-text']};`,
    `${PREFIX}weight-label: ${font['weight-label']};`,
    `${PREFIX}weight-strong: ${font['weight-strong']};`,
    '',
  ];

  const [base, baseUnit] = unit(type.base);
  const ratio = Number(type.scale);
  for (const [name, exponent] of Object.entries(SIZES)) {
    out.push(`${PREFIX}size-${name}: ${general(base * ratio ** exponent)}${baseUnit};`);
  }
  // The one fluid step: a wall-sized heading runs between mega and two rungs above it.
  out.push(
    `${PREFIX}size-wall: clamp(${general(base * ratio ** 5)}${baseUnit}, 9vw, ${general(base * ratio ** 7)}${baseUnit});`,
  );
  out.push(
    '',
    `${PREFIX}leading: ${type.leading};`,
    `${PREFIX}measure: ${type.measure};`,
    `${PREFIX}label-size: ${type['label-size']};`,
    `${PREFIX}label-track: ${type['label-track']};`,
    `${PREFIX}display-track: ${type['display-track']};`,
    `${PREFIX}display-leading: ${type['display-leading']};`,
    '',
  );

  const [step, stepUnit] = unit(space.step);
  for (const [name, factor] of Object.entries(SPACES)) {
    out.push(`${PREFIX}space-${name}: ${general(step * factor)}${stepUnit};`);
  }
  out.push(
    '',
    `${PREFIX}gutter: clamp(${space['gutter-min']}, ${space['gutter-ideal']}, ${space['gutter-max']});`,
    `${PREFIX}gutter-col: clamp(${space['gutter-col-min']}, ${space['gutter-col-ideal']}, ${space['gutter-col-max']});`,
    `${PREFIX}label-row: ${space['label-row']};`,
    `${PREFIX}title-row: ${space['title-row']};`,
    `${PREFIX}sheet-max: ${space['sheet-max']};`,
    `${PREFIX}radius: ${shape.radius};`,
    `${PREFIX}hairline: ${shape.hairline};`,
    `${PREFIX}dot: ${shape.dot};`,
    `${PREFIX}dot-pitch: ${shape['dot-pitch']};`,
    '',
    `${PREFIX}keyword-weight: ${theme.code['keyword-weight']};`,
    `${PREFIX}comment-style: ${theme.code['comment-style']};`,
    `${PREFIX}string-style: ${theme.code['string-style']};`,
    '',
    `${PREFIX}grain: url("${theme.grain.image}");`,
  );
  return out;
}

/**
 * @param {Theme} theme
 * @param {string} scheme
 * @returns {string[]}
 */
function palette(theme, scheme) {
  const colours = theme.palette[scheme];
  const syntax = theme.syntax[scheme];
  const side = ground(theme, scheme);
  const loud = loudAlpha(theme, scheme).toString(16).padStart(2, '0');
  return [
    ...PALETTE.map((key) => `${PREFIX}${key}: ${colours[key]};`),
    ...SYNTAX.map((key) => `${PREFIX}syntax-${key}: ${syntax[key]};`),
    ...LOUD.map((key) => `${PREFIX}${key}-tint: ${colours[key]}${loud};`),
    ...VOICES.flatMap((key) => {
      const tint = voiceTint(theme, scheme, key);
      return [`${PREFIX}voice-${key}-ground: ${tint.ground};`, `${PREFIX}voice-${key}-line: ${tint.line};`];
    }),
    `${PREFIX}grain-opacity: ${theme.grain[`opacity-${side}`]};`,
    `${PREFIX}grain-blend: ${theme.grain[`blend-${side}`]};`,
    ...Object.entries(SIDED).map(([key, values]) => `${PREFIX}${key}: ${values[side]};`),
  ];
}

/**
 * The whole `theme-<name>.css`.
 * @param {Theme} theme
 * @returns {string}
 */
export function render(theme) {
  const { name } = theme.meta;
  const fallback = theme.meta['default-scheme'];
  const base = fallback === 'system' || fallback === 'light' ? 'light' : 'dark';
  const declared = fallback === 'system' ? 'light dark' : fallback;

  /**
   * @param {string} selector
   * @param {string[]} lines
   */
  const block = (selector, lines) => {
    const body = lines.map((line) => (line ? '  ' + line : '')).join('\n');
    return `${selector} {\n${body}\n}\n`;
  };

  const out = [
    `/* Generated by src/tokens/build.js from themes/${name}.toml. Do not edit. */\n`,
    block(':root', [`color-scheme: ${declared};`, '', ...structure(theme), '', ...palette(theme, base)]),
  ];
  if (fallback === 'system') {
    const other = base === 'light' ? 'dark' : 'light';
    out.push(
      '@media (prefers-color-scheme: dark) {\n' +
        '  ' +
        block(':root:not([data-ds-scheme="light"])', ['color-scheme: dark;', ...palette(theme, other)])
          .replace(/\n/g, '\n  ')
          .trimEnd() +
        '\n}\n',
    );
  }
  // The attribute always wins, in both directions, so a page can offer a switch without knowing
  // which way the machine leans; each block follows the media one at equal specificity.
  for (const scheme of schemes(theme)) {
    out.push(
      block(`:root[data-ds-scheme="${scheme}"]`, [
        `color-scheme: ${ground(theme, scheme)};`,
        ...palette(theme, scheme),
      ]),
    );
  }
  return out.join('\n');
}

/**
 * Every theme, validated and in picker order. Throws one ThemeError naming every problem at once.
 * @param {string[]} [dirs] defaults to the package's `themes/`; an app adds its own beside it
 * @returns {Theme[]}
 */
export function themes(dirs = [THEMES_DIR]) {
  const files = [...index(dirs).values()];
  if (files.length === 0) throw new ThemeError('no themes found');
  /** @type {Theme[]} */
  const loaded = [];
  /** @type {string[]} */
  const problems = [];
  for (const file of files) {
    let theme;
    try {
      theme = load(file, dirs);
    } catch (error) {
      if (!(error instanceof ThemeError)) throw error;
      problems.push(`${path.basename(file)}: ${error.message}`);
      continue;
    }
    loaded.push(theme);
    problems.push(...checkContrast(theme));
  }
  if (problems.length) throw new ThemeError(problems.join('\n'));
  // The house theme leads the picker.
  return loaded.sort(
    (a, b) => a.meta.order - b.meta.order || (a.meta.name < b.meta.name ? -1 : a.meta.name > b.meta.name ? 1 : 0),
  );
}

/**
 * One `theme-<name>.css` per theme into `out`.
 * @param {string} out directory, created if missing
 * @param {Theme[]} [built] defaults to `themes()`
 * @returns {string[]} the files written
 */
export function writeThemes(out, built = themes()) {
  fs.mkdirSync(out, { recursive: true });
  return built.map((theme) => {
    const file = path.join(out, `theme-${theme.meta.name}.css`);
    fs.writeFileSync(file, render(theme));
    return file;
  });
}
