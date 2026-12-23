// The decisions hang's render.py made while writing markup, kept as functions so the story
// components and the Story template make them the same way: page numbers and anchors, a comic
// panel's ratios, when a box is short and a sample's trim.

/** @typedef {import('../types.js').StoryAspect} StoryAspect */
/** @typedef {import('../types.js').StoryTable} StoryTable */

/**
 * "03 / 12": two digits at least, because "01 / 05" reads as a plate number and "1 / 5" as a
 * fraction.
 * @param {number} n one-based
 * @param {number} count pages in the document
 */
export function place(n, count) {
  const width = Math.max(2, String(count).length);
  return `${String(n).padStart(width, '0')} / ${String(count).padStart(width, '0')}`;
}

/**
 * The section's anchor: its id, so a link survives a page added above, else `p` and its number.
 * @param {{ id?: string }} page
 * @param {number} n one-based
 */
export function anchor(page, n) {
  return page.id || `p${n}`;
}

/**
 * Python's `{x:.Ng}`: N significant digits, trailing zeros dropped.
 * @param {number} x
 * @param {number} digits
 */
export function sig(x, digits) {
  return String(Number(x.toPrecision(digits)));
}

/** A cell is square unless the page says otherwise. */
export const CELL = Object.freeze(/** @type {StoryAspect} */ ([1, 1]));
// Wider than this, a panel across a phone would be a sliver of picture.
export const NARROW_WIDEST = 3 / 2;
// Characters a box can hold and still sit inside a phone-wide picture: past this it covers most
// of a 3:2 picture, so it straddles the picture's edge instead.
export const SHORT_BOX = 120;

/**
 * A panel's ratio at full width (its span of cells) and on a phone (capped at 3:2), formatted as
 * the inline custom properties carry them.
 * @param {number} span cells, 1 to 3
 * @param {StoryAspect | null | undefined} cell the page's aspect
 * @returns {{ wide: string, narrow: string }}
 */
export function panelRatios(span, cell) {
  const [w, h] = cell ?? CELL;
  const wide = (span * w) / h;
  return { wide: sig(wide, 4), narrow: sig(Math.min(wide, NARROW_WIDEST), 4) };
}

/**
 * Whether a box sits inside its corner on a phone: by what it reads, label and text, never by
 * its markup or link targets.
 * @param {string} label plain text, the first box's only
 * @param {string} words the box's text with its markup left out
 */
export function isShort(label, words) {
  return [...`${label} ${words}`.trim()].length <= SHORT_BOX;
}

/**
 * An inlined drawing starts at its `<svg`: a prolog or a doctype is not allowed in a page.
 * @param {string} markup the file as read
 */
export function drawingMarkup(markup) {
  return markup.slice(Math.max(markup.indexOf('<svg'), 0)).trim();
}

// A preview sits in half a page: a few rows, short cells, a screen of lines.
export const SAMPLE_ROWS = 4;
export const SAMPLE_LINES = 12;
export const CELL_CHARS = 22;
// The highlighter's name for a sample, by suffix; a CSV is a table instead.
export const SAMPLE_LANGS = Object.freeze({ '.json': 'json', '.jsonl': 'json', '.toml': 'toml' });

/**
 * @param {string} cell
 */
function clip(cell) {
  const chars = [...cell];
  return chars.length <= CELL_CHARS ? cell : chars.slice(0, CELL_CHARS - 1).join('') + '…';
}

/**
 * One CSV record in Python's default dialect: commas, double quotes, a doubled quote inside.
 * @param {string} line
 * @returns {string[]}
 */
function csvRecord(line) {
  /** @type {string[]} */
  const cells = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === ',') {
      cells.push(cell);
      cell = '';
    } else cell += c;
  }
  cells.push(cell);
  return cells;
}

/**
 * Python's `str.splitlines()` for the line ends a sample file has.
 * @param {string} text
 */
function lines(text) {
  const out = text.split(/\r\n|\r|\n/);
  if (out.length && out[out.length - 1] === '') out.pop();
  return out;
}

/**
 * A tree row's sample, trimmed to what half a page can show: a CSV becomes a table of its header
 * and first rows, cells clipped; anything else its first lines, with the highlighter's language
 * by suffix. Tree's sample shape: the Story template swaps `text` for `code` once it highlights.
 * @param {string} src the sample's path as written, for its suffix
 * @param {string} text the file's text
 * @returns {{ table: StoryTable } | { text: string, lang: string }}
 */
export function trimSample(src, text) {
  const dot = src.lastIndexOf('.');
  const suffix = dot >= 0 ? src.slice(dot).toLowerCase() : '';
  if (suffix === '.csv') {
    const records = lines(text).map(csvRecord);
    const [head = [], ...body] = records;
    return { table: { head: head.map(clip), rows: body.slice(0, SAMPLE_ROWS).map((r) => r.map(clip)) } };
  }
  const all = lines(text);
  const cut = all.slice(0, SAMPLE_LINES).join('\n') + (all.length > SAMPLE_LINES ? '\n…' : '');
  const lang = /** @type {Record<string, string>} */ (SAMPLE_LANGS)[suffix] ?? '';
  return { text: cut, lang };
}
