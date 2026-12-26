import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { checkContrast, general, load, render, THEMES_DIR, themes, ThemeError } from '../src/tokens/build.js';
import { DP_PER_REM, emit, HEADER, types, writeKotlin } from '../src/tokens/kotlin.js';
import { COMPOSE_LENGTH, DENSITY, LOUD, SCHEMA, SIZES } from '../src/tokens/schema.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const appThemes = path.join(here, '..', 'examples', 'themes');
const mono = fs.readFileSync(path.join(THEMES_DIR, 'mono.toml'), 'utf8');

/** @type {string[]} */
const made = [];
const tmp = () => {
  const dir = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR ?? '/tmp'), 'ds-kt-'));
  made.push(dir);
  return dir;
};
afterEach(() => {
  for (const dir of made.splice(0)) fs.rmSync(dir, { recursive: true });
});

/**
 * @param {Record<string, string>} files name to TOML
 * @returns {string} the directory
 */
const themeDir = (files) => {
  const dir = tmp();
  for (const [name, toml] of Object.entries(files)) fs.writeFileSync(path.join(dir, `${name}.toml`), toml);
  return dir;
};

describe('extends', () => {
  it('lays the child over its parent and validates the whole', () => {
    const [sans] = themes([THEMES_DIR, appThemes]).filter((t) => t.meta.name === 'sans');
    const [base] = themes().filter((t) => t.meta.name === 'mono');
    expect(sans.font.sans).toBe('Inter, ui-sans-serif, system-ui, sans-serif');
    expect(sans.font.mono).toBe(base.font.mono);
    expect(sans.palette).toEqual(base.palette);
    expect(sans.meta.label).toBe('Sans');
    expect('extends' in sans).toBe(false);
  });

  it('merges one role of one scheme and holds the merged theme to the floors', () => {
    const dir = themeDir({ grey: 'extends = "mono"\n[meta]\nname = "grey"\n[palette.light]\ntext = "#888888"\n' });
    const grey = load(path.join(dir, 'grey.toml'));
    expect(grey.palette.light.text).toBe('#888888');
    expect(grey.palette.light.bg).toBe('#f2f0ec');
    expect(checkContrast(grey)).toContain('grey/light: text on bg is 3.11:1, floor is 7:1');
    expect(() => themes([THEMES_DIR, dir])).toThrow(/grey\/light: text on bg/);
  });

  it('rejects a cycle, an unknown parent and a name in two directories', () => {
    const cycle = themeDir({ a: 'extends = "b"\n', b: 'extends = "a"\n' });
    expect(() => load(path.join(cycle, 'a.toml'))).toThrow(new ThemeError('extends cycle: a -> b -> a'));
    const lost = themeDir({ a: 'extends = "nope"\n' });
    expect(() => load(path.join(lost, 'a.toml'))).toThrow(/^extends 'nope': no such theme; one of .*mono/);
    const twin = themeDir({ mono });
    expect(() => themes([THEMES_DIR, twin])).toThrow(/theme 'mono' is in both/);
  });
});

describe('kotlin', () => {
  const built = themes([THEMES_DIR, appThemes]);

  it('maps every length in the schema to one Compose type', () => {
    for (const [section, keys] of Object.entries(SCHEMA)) {
      for (const [key, kind] of Object.entries(keys)) {
        expect(kind === 'len', `${section}.${key}`).toBe(Boolean(COMPOSE_LENGTH[section]?.[key]));
      }
    }
  });

  it('declares a field for every schema key', () => {
    const kotlin = types('ds.tokens');
    for (const keys of Object.values(SCHEMA)) {
      for (const key of Object.keys(keys)) {
        const field = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        expect(kotlin).toMatch(new RegExp(`val ${field}: `));
      }
    }
  });

  it('lands the scale on the CSS sizes, a rem as 20 sp', () => {
    const theme = built[0];
    const kotlin = emit(theme, 'ds.tokens');
    expect(DP_PER_REM).toBe(20);
    const base = Number.parseFloat(theme.type.base);
    for (const [name, exponent] of Object.entries(SIZES)) {
      const sp = Number(general(base * theme.type.scale ** exponent)) * DP_PER_REM;
      expect(kotlin).toContain(`        ${name} = ${Number(sp.toFixed(4))}.sp,`);
    }
    expect(kotlin).toContain('displayTrack = (-0.02).em,');
    expect(kotlin).toContain('measure = CssLength(72f, CssUnit.CH),');
  });

  it('writes the grid at 100 %, a px growing with the rem and the hairline not', () => {
    const [mono, catppuccin] = built.map((theme) => emit(theme, 'ds.tokens'));
    [7, 14, 21, 28, 42, 56].forEach((dp, i) => expect(mono).toContain(`space${[1, 2, 3, 4, 6, 8][i]} = ${dp}.dp,`));
    expect(catppuccin).toContain('radius = 7.5.dp,');
    for (const kotlin of [mono, catppuccin]) expect(kotlin).toContain('hairline = 1.dp,');
  });

  it('writes what no theme varies once, its percents on their own step', () => {
    const kotlin = types('ds.tokens');
    for (const line of [
      'val target: Dp = 44.dp',
      'val button: Dp = 48.dp',
      'val leastTarget: Dp = 36.dp',
      'val leastText: TextUnit = 9.sp',
      'const val NORMAL: Int = 100',
      'const val LEAST_PERCENT: Int = 75',
      'const val MOST_PERCENT: Int = 125',
      'const val PERCENT_STEP: Int = 5',
    ]) {
      expect(kotlin).toContain(`    ${line}\n`);
    }
    for (const key of /** @type {const} */ (['normal', 'most-percent'])) {
      expect((DENSITY[key] - DENSITY['least-percent']) % DENSITY['percent-step']).toBe(0);
    }
  });

  it('gives each scheme the tints the CSS has', () => {
    for (const theme of built) {
      const css = render(theme);
      const kotlin = emit(theme, 'ds.tokens');
      for (const key of LOUD) {
        const found = [...css.matchAll(new RegExp(`--ds-${key}-tint: #(\\w{6})(\\w{2});`, 'g'))];
        expect(found.length).toBeGreaterThan(0);
        for (const [, hex, alpha] of found) expect(kotlin).toContain(`${key} = Color(0x${(alpha + hex).toUpperCase()}),`);
      }
    }
  });

  it('picks the first bundled face of each stack', () => {
    const sans = built.find((t) => t.meta.name === 'sans');
    const kotlin = emit(/** @type {import('../src/types.js').Theme} */ (sans), 'ds.tokens');
    expect(kotlin).toContain('mono = Face.JETBRAINS_MONO,');
    expect(kotlin).toContain('sans = Face.INTER,');
  });

  it('fails a stack with no bundled face and a length Compose has no unit for', () => {
    const face = themeDir({ face: 'extends = "mono"\n[meta]\nname = "face"\n[font]\nmono = "Menlo, monospace"\n' });
    expect(() => writeKotlin(tmp(), [load(path.join(face, 'face.toml'))])).toThrow(
      new ThemeError('face: font.mono: no bundled face in Menlo, monospace; bundled: Inter, JetBrains Mono'),
    );
    const wide = themeDir({ wide: 'extends = "mono"\n[meta]\nname = "wide"\n[shape]\nhairline = "0.1vw"\n' });
    expect(() => writeKotlin(tmp(), [load(path.join(wide, 'wide.toml'))])).toThrow(
      new ThemeError('wide: shape.hairline: 0.1vw is a hairline, expected px'),
    );
  });

  it('leaves the types to the library outside its package', () => {
    const out = tmp();
    expect(writeKotlin(out, built, 'app.themes').map((f) => path.basename(f))).not.toContain('Tokens.kt');
    expect(fs.readFileSync(path.join(out, 'Themes.kt'), 'utf8')).toContain('package app.themes\n\nimport ds.tokens.*\n');
  });

  it('replaces what it generated before and nothing else', () => {
    const out = tmp();
    fs.writeFileSync(path.join(out, 'GoneTheme.kt'), `${HEADER} from the gone theme. Do not edit.\n`);
    fs.writeFileSync(path.join(out, 'Mine.kt'), 'package mine\n');
    const written = writeKotlin(out, built).map((f) => path.basename(f));
    expect(written).toEqual(['Tokens.kt', 'MonoTheme.kt', 'CatppuccinTheme.kt', 'SansTheme.kt', 'Themes.kt']);
    expect(fs.readdirSync(out).sort()).toEqual([...written, 'Mine.kt'].sort());
    expect(fs.readFileSync(path.join(out, 'Themes.kt'), 'utf8')).toContain(
      'listOf(MonoTheme, CatppuccinTheme, SansTheme)',
    );
  });
});
