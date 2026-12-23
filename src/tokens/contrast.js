// WCAG 2.1 relative-luminance contrast and the floors every theme is held to. Port of
// build.py's contrast helpers and CONTRAST table.

/**
 * @param {string} hexColour `#rrggbb`
 * @returns {number} WCAG relative luminance
 */
export function luminance(hexColour) {
  const channels = [1, 3, 5].map((i) => {
    const c = parseInt(hexColour.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const [r, g, b] = channels;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * @param {string} fg
 * @param {string} bg
 * @returns {number} ratio, at least 1
 */
export function contrast(fg, bg) {
  const a = luminance(fg);
  const b = luminance(bg);
  const [lo, hi] = a < b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * @param {string} from `#rrggbb`
 * @param {string} to `#rrggbb`
 * @param {number} share of `to`, 0 to 1
 * @returns {string} the sRGB mix, as `#rrggbb`
 */
export function mix(from, to, share) {
  const channel = (/** @type {number} */ i) => {
    const a = parseInt(from.slice(i, i + 2), 16);
    const b = parseInt(to.slice(i, i + 2), 16);
    return Math.round(a + (b - a) * share).toString(16).padStart(2, '0');
  };
  return `#${channel(1)}${channel(3)}${channel(5)}`;
}

// pair -> floor. The page is held to AAA because that is where the reading happens; a panel is
// held above AA with headroom, since demanding AAA on every step compresses the ladder until the
// steps stop reading as steps. The two rule floors are the point below which a hairline stops
// being visible on the panel it divides.
/** @type {ReadonlyArray<readonly [string, string, number]>} */
export const CONTRAST = Object.freeze([
  ['text', 'bg', 7.0],
  ['text', 'surface', 5.5],
  ['text', 'surface-hover', 5.5],
  ['text', 'raised', 5.5],
  ['muted', 'bg', 4.5],
  ['muted', 'surface', 4.5],
  ['faint', 'bg', 3.0],
  ['accent-ink', 'accent', 4.5],
  ['band-ink', 'band', 7.0],
  ['ok', 'bg', 4.5],
  ['warn', 'bg', 4.5],
  ['danger', 'bg', 4.5],
  ['line', 'bg', 1.4],
  ['line-soft', 'surface', 1.1],
]);

/** A comment is meant to recede, so it is held to the large-text floor; the rest is code you read. */
export const SYNTAX_FLOOR = Object.freeze({ comment: 3.0, other: 4.5 });

/** A state's word, read on the block of its own tone that a status needing someone stands on. */
export const STATE_FLOOR = 4.5;

/** Kept over that floor when a tint is computed: a screen rounds the blend to 8 bits a channel. */
export const STATE_MARGIN = 0.05;

/** A voice's ground is a panel a turn is read on: the ink floors `surface` is held to. */
export const VOICE_FLOOR = Object.freeze({ text: 5.5, muted: 4.5 });
