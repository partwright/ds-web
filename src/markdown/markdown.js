// The Markdown dialect as markdown-it rules: commonmark plus tables, a `::name arg::` line as a
// marker token, `::cols::` ... `::col::` ... `::end::` as a container, and a paragraph of only
// images marked as figures. Markers are tokens, so a marker inside a fence stays text and none
// ever joins a paragraph.
import MarkdownIt from 'markdown-it';

// A marker owns its line: a name, at most one argument, then at most one flag word.
export const MARKER = /^::([\p{L}\p{N}_-]+)(?: ([\p{L}\p{N}_-]+))?(?: ([\p{L}\p{N}_-]+))?::$/u;
export const COLS = Object.freeze({ OPEN: '::cols::', SPLIT: '::col::', CLOSE: '::end::' });
export const TOKENS = Object.freeze({
  MARKER: 'ds_marker',
  COLS_OPEN: 'ds_cols_open',
  COLS_CLOSE: 'ds_cols_close',
  COL_OPEN: 'ds_col_open',
  COL_CLOSE: 'ds_col_close',
});

/** @typedef {import('markdown-it').StateBlock} StateBlock */
/** @typedef {import('markdown-it').StateCore} StateCore */

/**
 * @param {StateBlock} state
 * @param {number} line
 */
function lineText(state, line) {
  return state.src.slice(state.bMarks[line] + state.tShift[line], state.eMarks[line]).trimEnd();
}

/**
 * @param {StateBlock} state
 * @param {number} line
 */
const indented = (state, line) => state.sCount[line] - state.blkIndent >= 4;

/**
 * `::cols::` to the first `::end::`, cut at each `::col::`; every column is parsed as blocks of
 * its own. Without an `::end::` it is no container, and the marker rule refuses it.
 * @param {StateBlock} state
 * @param {number} start
 * @param {number} end
 * @param {boolean} silent
 */
function cols(state, start, end, silent) {
  if (indented(state, start) || lineText(state, start) !== COLS.OPEN) return false;
  /** @type {number[]} */
  const stops = [];
  let close = -1;
  for (let line = start + 1; line < end; line++) {
    const text = lineText(state, line);
    if (text === COLS.CLOSE) {
      close = line;
      break;
    }
    if (text === COLS.SPLIT) stops.push(line);
  }
  if (close < 0) return false;
  if (silent) return true;
  const { parentType, lineMax } = state;
  state.push(TOKENS.COLS_OPEN, 'div', 1).map = [start, close + 1];
  let from = start + 1;
  for (const stop of [...stops, close]) {
    state.push(TOKENS.COL_OPEN, 'div', 1).map = [from, stop];
    // As markdown-it-container nests: the column's lines are a document of their own.
    state.parentType = /** @type {StateBlock['parentType']} */ ('ds_col');
    state.lineMax = stop;
    state.md.block.tokenize(state, from, stop);
    state.parentType = parentType;
    state.lineMax = lineMax;
    state.push(TOKENS.COL_CLOSE, 'div', -1);
    from = stop + 1;
  }
  state.push(TOKENS.COLS_CLOSE, 'div', -1);
  state.line = close + 1;
  return true;
}

/**
 * @param {StateBlock} state
 * @param {number} start
 * @param {number} _end
 * @param {boolean} silent
 */
function marker(state, start, _end, silent) {
  if (indented(state, start)) return false;
  const found = MARKER.exec(lineText(state, start));
  if (!found) return false;
  if (silent) return true;
  const token = state.push(TOKENS.MARKER, '', 0);
  token.map = [start, start + 1];
  token.meta = { name: found[1], arg: found[2] ?? null, flag: found[3] ?? null };
  token.block = true;
  state.line = start + 1;
  return true;
}

/**
 * A paragraph of only images becomes a row of figures, or one full-measure figure.
 * @param {StateCore} state
 */
function figures(state) {
  const found = state.tokens;
  for (let i = 1; i < found.length - 1; i++) {
    const inline = found[i];
    if (inline.type !== 'inline' || found[i - 1].type !== 'paragraph_open') continue;
    const kids = inline.children ?? [];
    const images = kids.filter((k) => k.type === 'image');
    const others = kids.filter(
      (k) => !['image', 'softbreak', 'hardbreak'].includes(k.type) && !(k.type === 'text' && !k.content.trim()),
    );
    if (!images.length || others.length) continue;
    found[i - 1].meta = { ...found[i - 1].meta, figures: images.length };
  }
}

/** Interrupts a paragraph, a list or a quote, as a marker on its own line must. */
const ALT = { alt: ['paragraph', 'reference', 'blockquote', 'list'] };

/**
 * The page dialect: markers and cols on top of commonmark and tables.
 * @returns {import('markdown-it').MarkdownIt}
 */
export function pageMarkdown() {
  const md = new MarkdownIt('commonmark', { typographer: false }).enable('table');
  md.block.ruler.before('fence', 'ds_cols', cols, ALT);
  md.block.ruler.before('fence', 'ds_marker', marker, ALT);
  md.core.ruler.push('ds_figures', figures);
  return md;
}

/**
 * A file a page opens, rendered as plain Markdown: no markers, no figures, tables on.
 * @returns {import('markdown-it').MarkdownIt}
 */
export function plainMarkdown() {
  return new MarkdownIt('commonmark').enable('table');
}

/**
 * A story's prose: plain Markdown plus strikethrough, which hang's notes are written with.
 * @returns {import('markdown-it').MarkdownIt}
 */
export function storyMarkdown() {
  return plainMarkdown().enable('strikethrough');
}
