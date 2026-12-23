// A file a page names, highlighted by its suffix. Port of the suffix half of explainer-kit's
// files.py; what a dialog shows of each kind is the Markdown pipeline's (src/markdown/pipeline.js).
import { ALIASES, escape, highlight, languages as known } from './highlight.js';
import { lines, splitLines } from './code.js';
import { KOTLIN } from './kotlin.js';
import { PYTHON } from './python.js';

/** @typedef {import('./code.js').Language} Language */

export const JSON_SUFFIXES = Object.freeze(['.json', '.jsonl']);

/**
 * The highlighter's name for a fence's or a suffix's language, or null when it has none.
 * @param {string} name without the dot
 * @returns {string | null}
 */
export function highlighterFor(name) {
  const found = ALIASES[name] ?? name;
  return known().includes(found) ? found : null;
}

/**
 * The code-link languages a file may be tokenised by, the explainer's own after the two built in.
 * @param {Iterable<Language>} languages
 * @returns {Map<string, Language>} suffix to language
 */
export function bySuffix(languages = []) {
  return new Map([PYTHON, KOTLIN, ...languages].flatMap((lang) => lang.suffixes.map((s) => [s, lang])));
}

/**
 * Highlighted HTML per line by suffix; a suffix nothing highlights stays escaped text.
 * @param {string} text
 * @param {string} suffix with the dot
 * @param {Iterable<Language>} [languages]
 * @returns {string[]}
 */
export function sourceLines(text, suffix, languages = []) {
  suffix = suffix.toLowerCase();
  const language = bySuffix(languages).get(suffix);
  if (language) return lines(language.tokens(text));
  const name = JSON_SUFFIXES.includes(suffix) ? 'javascript' : highlighterFor(suffix.slice(1));
  if (name) return splitLines(highlight(text, name));
  return text.split('\n').map(escape);
}

/**
 * One CSV line's fields, as Python's csv module reads the default dialect: commas, double
 * quotes, a doubled quote inside quotes.
 * @param {string} line
 * @returns {string[]}
 */
function fields(line) {
  /** @type {string[]} */
  const out = [];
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
      out.push(cell);
      cell = '';
    } else cell += c;
  }
  out.push(cell);
  return out;
}

/**
 * A CSV as Table's props, cells escaped; `clip` cuts long cells, so a preview stays one screen
 * wide.
 * @param {string} text
 * @param {number | null} [clip]
 * @returns {{ head: string[], rows: string[][] }}
 */
export function csvTable(text, clip = null) {
  /** @param {string} value */
  const cell = (value) => (clip === null || value.length <= clip ? value : `${value.slice(0, clip - 1)}…`);
  const [header = [], ...rows] = text.split(/\r\n|\r|\n/).filter((line, i, all) => i < all.length - 1 || line).map(fields);
  return { head: header.map(cell), rows: rows.map((row) => row.map((c) => escape(cell(c)))) };
}
