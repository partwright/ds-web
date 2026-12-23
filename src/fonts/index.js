// The one place naming a typeface a page embeds: the faces, inlined as base64, and the three
// font tokens pointed at them. Port of explainer-kit's fonts.py. The themes name faces a static
// file cannot ship (mono's Berkeley Mono), and prose reads better in a sans; code stays mono.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// src/fonts and dist/ssr sit at the same depth, so the files are found from either.
const FONTS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src', 'fonts');

// Subsets as Google Fonts splits them, so a page in one script loads one file per face.
export const LATIN =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,' +
  'U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
export const CYRILLIC = 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116';

/** The cuts a family ships; without an italic one the browser slants the upright. */
export const STYLES = Object.freeze({ NORMAL: 'normal', ITALIC: 'italic' });

/**
 * @typedef {object} Face
 * @property {string} family
 * @property {string} file a variable-weight woff2, absolute
 * @property {string} unicodeRange
 * @property {'normal' | 'italic'} style
 */

/**
 * @typedef {object} Typeface
 * @property {string} sans
 * @property {string} mono
 * @property {Face[]} faces
 */

/**
 * `@font-face` rules with the files inlined, then the three face tokens. After the theme's
 * sheet, so the tokens win by the cascade.
 * @param {Typeface} typeface
 * @returns {string}
 */
export function fontsCss(typeface) {
  const faces = typeface.faces
    .map(
      (f) =>
        `@font-face{font-family:'${f.family}';font-style:${f.style};font-weight:100 900;font-display:swap;` +
        `unicode-range:${f.unicodeRange};src:url(data:font/woff2;base64,` +
        `${fs.readFileSync(f.file).toString('base64')}) format('woff2')}`,
    )
    .join('');
  const tokens = {
    '--ds-font-sans': `'${typeface.sans}', system-ui, sans-serif`,
    '--ds-font-display': `'${typeface.sans}', system-ui, sans-serif`,
    '--ds-font-mono': `'${typeface.mono}', ui-monospace, Menlo, monospace`,
  };
  return `${faces}:root{${Object.entries(tokens)
    .map(([k, v]) => `${k}:${v};`)
    .join('')}}`;
}

/**
 * One face per family, script and style.
 * @param {string} family
 * @param {string} stem the files' prefix in src/fonts
 * @returns {Face[]}
 */
const cuts = (family, stem) =>
  [STYLES.NORMAL, STYLES.ITALIC].flatMap((style) =>
    /** @type {const} */ ([['latin', LATIN], ['cyrillic', CYRILLIC]]).map(([script, unicodeRange]) => ({
      family,
      file: path.join(FONTS, `${stem}-${script}-wght${style === STYLES.ITALIC ? '-italic' : ''}.woff2`),
      unicodeRange,
      style,
    })),
  );

/**
 * The families src/fonts bundles, each with its files' prefix: what an inlined page and the
 * Kotlin emitter can name.
 */
export const FAMILIES = Object.freeze({
  INTER: Object.freeze({ family: 'Inter', stem: 'Inter' }),
  JETBRAINS_MONO: Object.freeze({ family: 'JetBrains Mono', stem: 'JetBrainsMono' }),
});

/**
 * Inter for prose, JetBrains Mono for code, Latin and Cyrillic, upright and italic: 330 KB of
 * base64. The italics are Fontsource 5.3.0's cuts.
 */
export const INTER = Object.freeze({
  sans: 'Inter',
  mono: 'JetBrains Mono',
  faces: Object.values(FAMILIES).flatMap((f) => cuts(f.family, f.stem)),
});

/**
 * JetBrains Mono for every role, upright only: a console is data, and a slanted number is no
 * easier to read. 70 KB of base64.
 */
export const MONO = Object.freeze({
  sans: 'JetBrains Mono',
  mono: 'JetBrains Mono',
  faces: cuts(FAMILIES.JETBRAINS_MONO.family, FAMILIES.JETBRAINS_MONO.stem).filter((face) => face.style === STYLES.NORMAL),
});
