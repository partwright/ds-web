import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { contrast, mix, STATE_FLOOR, STATE_MARGIN } from '../src/tokens/contrast.js';
import { checkContrast, general, ground, load, loudAlpha, render, schemes, themes, ThemeError } from '../src/tokens/build.js';
import { LOUD, LOUD_GROUNDS, LOUD_MIX, tokenNames } from '../src/tokens/schema.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const golden = path.join(here, 'golden');

describe('themes', () => {
  const built = themes();

  it('are valid and in picker order', () => {
    expect(built.map((t) => t.meta.name)).toEqual(['mono', 'catppuccin']);
  });

  // The fixtures are the Python build's output with three edits: the header line names build.js,
  // the chrome tokens (gutter-col, label-row, title-row, grain) are added, and so are the story's
  // mat and sided tokens, the voices' tints and the loud states' tints.
  it('render byte-identical to the Python build', () => {
    for (const theme of built) {
      const file = path.join(golden, `theme-${theme.meta.name}.css`);
      expect(render(theme)).toBe(fs.readFileSync(file, 'utf8'));
    }
    const fixtures = fs.readdirSync(golden).filter((/** @type {string} */ f) => f.startsWith('theme-'));
    expect(fixtures.length).toBe(built.length);
  });

  it('declare exactly the token names the schema knows', () => {
    // A var() on a name no sheet declares renders as nothing; switching themes must not do that.
    for (const theme of built) {
      const declared = new Set([...render(theme).matchAll(/^\s*(--ds-[a-z0-9-]+):/gm)].map((m) => m[1]));
      expect(declared).toEqual(tokenNames());
    }
  });

  it('list light and dark first, extras in file order', () => {
    expect(schemes(built[0])).toEqual(['light', 'dark', 'white', 'black']);
  });

  it('pass contrast', () => {
    for (const theme of built) expect(checkContrast(theme)).toEqual([]);
  });

  it('keep a loud state legible on its tint, lowering the tint where the floor needs it', () => {
    const full = Math.round(LOUD_MIX * 255);
    for (const theme of built) {
      for (const scheme of schemes(theme)) {
        const colours = theme.palette[scheme];
        const alpha = loudAlpha(theme, scheme);
        const worst = (/** @type {number} */ a) =>
          Math.min(
            ...LOUD.flatMap((key) =>
              LOUD_GROUNDS.filter((on) => contrast(colours[key], colours[on]) >= STATE_FLOOR).map((on) =>
                contrast(colours[key], mix(colours[on], colours[key], a / 255)),
              ),
            ),
          );
        // The page itself is never the ground left out.
        for (const key of LOUD) expect(contrast(colours[key], colours.bg)).toBeGreaterThanOrEqual(STATE_FLOOR);
        expect(worst(alpha)).toBeGreaterThanOrEqual(STATE_FLOOR + STATE_MARGIN);
        if (alpha < full) expect(worst(alpha + 1)).toBeLessThan(STATE_FLOOR + STATE_MARGIN);
        for (const key of LOUD) expect(render(theme)).toContain(`--ds-${key}-tint: ${colours[key]}${alpha.toString(16).padStart(2, '0')};`);
      }
    }
  });

  it('keep the floor however the screen rounds the blend', () => {
    for (const theme of built) {
      for (const scheme of schemes(theme)) {
        const colours = theme.palette[scheme];
        const share = loudAlpha(theme, scheme) / 255;
        for (const round of [Math.floor, Math.ceil]) {
          const blend = (/** @type {string} */ on, /** @type {string} */ ink) =>
            '#' +
            [1, 3, 5]
              .map((i) => [on, ink].map((hex) => parseInt(hex.slice(i, i + 2), 16)))
              .map(([under, over]) => round(under + (over - under) * share).toString(16).padStart(2, '0'))
              .join('');
          for (const key of LOUD) {
            for (const on of LOUD_GROUNDS) expect(contrast(colours[key], blend(colours[on], colours[key]))).toBeGreaterThanOrEqual(STATE_FLOOR);
          }
        }
      }
    }
  });

  it('draw a visible tint in every light scheme: the full share', () => {
    const light = built.flatMap((theme) => schemes(theme).filter((s) => ground(theme, s) === 'light').map((s) => loudAlpha(theme, s)));
    expect(light).toEqual(Array(3).fill(Math.round(LOUD_MIX * 255)));
  });
});

describe('validation', () => {
  const mono = fs.readFileSync(path.join(here, '..', 'themes', 'mono.toml'), 'utf8');

  /**
   * @param {string} toml
   * @param {string} name
   */
  const attempt = (toml, name = 'mono') => {
    const dir = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR ?? '/tmp'), 'ds-'));
    const file = path.join(dir, `${name}.toml`);
    fs.writeFileSync(file, toml);
    try {
      return load(file);
    } finally {
      fs.rmSync(dir, { recursive: true });
    }
  };

  it('rejects an unknown key by name', () => {
    expect(() => attempt(mono.replace('hairline = "1px"', 'hairline = "1px"\nhairlin = "2px"'))).toThrow(
      new ThemeError('unknown key shape.hairlin'),
    );
  });

  it('rejects a missing role by name', () => {
    expect(() => attempt(mono.replace('faint = "#83807a"\n', ''))).toThrow(
      new ThemeError('missing role palette.light.faint'),
    );
  });

  it('rejects a scheme without its voices, and a voice no schema names', () => {
    expect(() => attempt(mono.replace('[voice.black]', '[voice.blak]'))).toThrow(
      new ThemeError('missing section [voice.black]'),
    );
    expect(() => attempt(mono.replace('[voice.light]\n', '[voice.light]\n5 = "#4c6cac"\n'))).toThrow(
      new ThemeError('unknown role voice.light.5'),
    );
  });

  it('holds the ink floors on a voice\'s ground', () => {
    const theme = attempt(mono.replace('muted = "#55555d"', 'muted = "#64646c"'));
    expect(checkContrast(theme)).toEqual([
      'mono/light: muted on voice 1 is 4.44:1, floor is 4.5:1',
      'mono/light: muted on voice 3 is 4.46:1, floor is 4.5:1',
    ]);
  });

  it('rejects an uppercase hex with the Python message', () => {
    expect(() => attempt(mono.replace('bg = "#f2f0ec"', 'bg = "#F2F0EC"'))).toThrow(
      new ThemeError("palette.light.bg: expected lowercase #rrggbb, got '#F2F0EC'"),
    );
  });

  it('rejects a name that disagrees with the file', () => {
    expect(() => attempt(mono, 'other')).toThrow(new ThemeError("meta.name is 'mono', file is other.toml"));
  });

  it('rejects a grain opacity outside 0 to 1 and an unknown blend', () => {
    expect(() => attempt(mono.replace('opacity-light = 0.22', 'opacity-light = 22'))).toThrow(
      new ThemeError('grain.opacity-light: expected a number from 0 to 1'),
    );
    expect(() => attempt(mono.replace('blend-dark = "screen"', 'blend-dark = "glow"'))).toThrow(
      new ThemeError("grain.blend-dark: expected a mix-blend-mode, got 'glow'"),
    );
  });

  it('reports a failing pair with its ratio', () => {
    const theme = attempt(mono.replace('text = "#16181c"', 'text = "#888888"'));
    expect(checkContrast(theme)).toContain('mono/light: text on bg is 3.11:1, floor is 7:1');
  });
});

describe('general (.4g)', () => {
  it('matches Python on the cases that bit', () => {
    const cases = [
      [1.5625, '1.562'],
      [1.26 ** 5, '3.176'],
      [0.35 * 8, '2.8'],
      [1, '1'],
      [0.6299, '0.6299'],
      [12345, '1.234e+04'],
      [0.00001234, '1.234e-05'],
      [9.9999, '10'],
      [0.0001, '0.0001'],
    ];
    for (const [x, want] of cases) expect(general(Number(x))).toBe(want);
  });
});
