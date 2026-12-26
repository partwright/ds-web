// The closed theme schema. A theme may not invent a key and may not omit one: a palette missing
// `muted` would otherwise render as an inherited colour three pages away, and a misspelled
// `line-sofT` would vanish without a word. Port of build.py's constants.

export const PREFIX = '--ds-';

/** @typedef {'str' | 'int' | 'num' | 'len' | 'scheme' | 'slant' | 'fraction' | 'blend'} Kind */

// Scheme-invariant sections: one value serves both light and dark.
/** @type {Record<string, Record<string, Kind>>} */
export const SCHEMA = {
  meta: { name: 'str', label: 'str', 'default-scheme': 'scheme', order: 'int' },
  font: {
    mono: 'str',
    sans: 'str',
    display: 'str',
    'weight-text': 'int',
    'weight-label': 'int',
    'weight-strong': 'int',
  },
  type: {
    base: 'len',
    scale: 'num',
    measure: 'len',
    leading: 'num',
    'label-size': 'len',
    'label-track': 'len',
    'display-track': 'len',
    'display-leading': 'num',
  },
  space: {
    step: 'len',
    'gutter-min': 'len',
    'gutter-ideal': 'len',
    'gutter-max': 'len',
    'sheet-max': 'len',
    // Wider than the gutter: columns a gutter apart read as one paragraph.
    'gutter-col-min': 'len',
    'gutter-col-ideal': 'len',
    'gutter-col-max': 'len',
    // Fixed rows, so a ruled grid draws its hairlines once and a band under a title holds still.
    'label-row': 'len',
    'title-row': 'len',
  },
  // A dot is drawn, not bordered: a dotted border's dot diameter follows the border width.
  shape: { radius: 'len', hairline: 'len', dot: 'len', 'dot-pitch': 'len' },
  // A monotone theme spends weight and slant on a keyword, not hue, so these are theme values.
  code: { 'keyword-weight': 'int', 'comment-style': 'slant', 'string-style': 'slant' },
  // Paper noise over the sheet. Opacity and blend are not colours, so light-dark() cannot pick
  // them; the build writes them into each scheme's block by the ground it computes.
  grain: {
    image: 'str',
    'opacity-light': 'fraction',
    'opacity-dark': 'fraction',
    'blend-light': 'blend',
    'blend-dark': 'blend',
  },
};

/**
 * What each length becomes in Compose, since a CSS length carries its unit in the value and a
 * Kotlin field needs one type in every theme: `sp` text, `em` tracking, `dp` layout, `line` a dp
 * no density scales, `css` kept as value and unit where Compose has no counterpart (`ch`, `vw`).
 * @type {Record<string, Record<string, 'sp' | 'em' | 'dp' | 'line' | 'css'>>}
 */
export const COMPOSE_LENGTH = {
  type: { base: 'sp', measure: 'css', 'label-size': 'sp', 'label-track': 'em', 'display-track': 'em' },
  space: {
    step: 'dp',
    'gutter-min': 'dp',
    'gutter-ideal': 'css',
    'gutter-max': 'dp',
    'sheet-max': 'dp',
    'gutter-col-min': 'dp',
    'gutter-col-ideal': 'css',
    'gutter-col-max': 'dp',
    'label-row': 'dp',
    'title-row': 'dp',
  },
  shape: { radius: 'dp', hairline: 'line', dot: 'dp', 'dot-pitch': 'dp' },
};

/**
 * What no theme varies on a screen that is operated: a control's height and a button's at 100 %, in
 * dp; the floors no percent goes under, in dp and sp of the screen; the percents an app may offer.
 */
export const DENSITY = Object.freeze({
  target: 44,
  button: 48,
  'least-target': 36,
  'least-text': 9,
  normal: 100,
  'least-percent': 75,
  'most-percent': 125,
  'percent-step': 5,
});

/** The seventeen colour roles, in declaration order. */
export const PALETTE = Object.freeze([
  'bg',
  'surface',
  'surface-hover',
  'raised',
  'line',
  'line-soft',
  'text',
  'muted',
  'faint',
  'accent',
  'accent-ink',
  'band',
  'band-ink',
  'ok',
  'warn',
  'danger',
  'mat',
]);

/**
 * Values light-dark() cannot pick, written into each scheme's block by its computed ground as the
 * grain is: a line drawing turned negative with its hues turned back, so orange stays orange; and
 * a block kept for one side shown only while that side is in effect. Facts of the scheme's side,
 * not settings, so no theme names them.
 */
export const SIDED = Object.freeze({
  'drawing-filter': Object.freeze({ light: 'none', dark: 'invert(1) hue-rotate(180deg)' }),
  'light-only': Object.freeze({ light: 'contents', dark: 'none' }),
  'dark-only': Object.freeze({ light: 'none', dark: 'contents' }),
});

/** The six syntax roles a highlighter paints. */
export const SYNTAX = Object.freeze(['keyword', 'name', 'string', 'number', 'comment', 'punct']);

/** The modular scale, by exponent: a component asks for `large`, never for 2.1rem. */
export const SIZES = Object.freeze({
  micro: -2,
  small: -1,
  base: 0,
  medium: 1,
  large: 2,
  huge: 3,
  display: 4,
  mega: 5,
});

export const SPACES = Object.freeze({ 1: 1, 2: 2, 3: 3, 4: 4, 6: 6, 8: 8 });

export const SCHEME_DEFAULTS = Object.freeze(['system', 'light', 'dark']);
export const SLANTS = Object.freeze(['normal', 'italic']);
/** The speakers a demo can tint apart; a theme gives each one hue per scheme. */
export const VOICES = Object.freeze(['1', '2', '3', '4']);
/**
 * How much of a voice's hue the build mixes into the page for its ground and into `line` for its
 * border: the theme names a hue, never the tint, so every voice is tinted alike.
 */
export const VOICE_MIX = Object.freeze({ ground: 0.12, line: 0.5 });
/** The states that need someone: the only ones a status draws on a block of their own tone. */
export const LOUD = Object.freeze(['warn', 'danger']);
/** The block's share of that tone; a scheme whose word would fall under its floor gets less. */
export const LOUD_MIX = 0.16;
/** Where such a status stands: the page or a panel. */
export const LOUD_GROUNDS = Object.freeze(['bg', 'surface']);
/** The CSS mix-blend-mode keywords. */
export const BLENDS = Object.freeze([
  'normal',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity',
]);

/**
 * Every custom property the system declares. Derived from the schema rather than scraped from
 * built CSS, so a token that exists only because a stylesheet mentions it cannot bless itself.
 * @returns {Set<string>}
 */
export function tokenNames() {
  const names = new Set(PALETTE.map((key) => PREFIX + key));
  for (const key of SYNTAX) names.add(`${PREFIX}syntax-${key}`);
  for (const key of LOUD) names.add(`${PREFIX}${key}-tint`);
  for (const key of VOICES) for (const part of Object.keys(VOICE_MIX)) names.add(`${PREFIX}voice-${key}-${part}`);
  for (const key of ['keyword-weight', 'comment-style', 'string-style']) names.add(PREFIX + key);
  for (const key of ['mono', 'sans', 'display']) names.add(`${PREFIX}font-${key}`);
  for (const key of ['text', 'label', 'strong']) names.add(`${PREFIX}weight-${key}`);
  for (const key of Object.keys(SIZES)) names.add(`${PREFIX}size-${key}`);
  for (const key of Object.keys(SPACES)) names.add(`${PREFIX}space-${key}`);
  for (const key of [
    'size-wall',
    'leading',
    'measure',
    'label-size',
    'label-track',
    'display-track',
    'display-leading',
    'gutter',
    'gutter-col',
    'label-row',
    'title-row',
    'sheet-max',
    'dot',
    'dot-pitch',
    'radius',
    'hairline',
    'grain',
    'grain-opacity',
    'grain-blend',
    ...Object.keys(SIDED),
  ]) {
    names.add(PREFIX + key);
  }
  return names;
}
