// A folder tree written by hand in `tree.toml`, trimmed previews beside it: it shows the contract
// between stages, not whatever one run left on disk. Port of explainer-kit's tree.py, ending in
// reading/Tree's rows instead of markup.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'smol-toml';
import { escape, highlight } from '../highlight/highlight.js';
import { csvTable, JSON_SUFFIXES } from '../highlight/files.js';
import { ContentError } from './errors.js';

/** @typedef {import('../types.js').TreeRow} TreeRow */
/** @typedef {import('../types.js').TreeSample} TreeSample */

/**
 * A row as tree.toml writes it.
 * @typedef {object} RawRow
 * @property {string} name
 * @property {number} depth
 * @property {string} kind
 * @property {string} size
 * @property {string} sample a file beside tree.toml
 * @property {string} why plain text
 * @property {string} read a key of the explainer's `files`: the preview's name opens that file
 * @property {string} href a source excerpt, relative to tree.toml: the preview's name opens it
 * @property {boolean} muted
 * @property {boolean} default previewed while nothing is selected
 */

/** @type {RawRow} */
const DEFAULTS = Object.freeze({
  name: '',
  depth: 0,
  kind: '',
  size: '',
  sample: '',
  why: '',
  read: '',
  href: '',
  muted: false,
  default: false,
});
const REQUIRED = Object.freeze(['name', 'depth']);

/**
 * The rows, checked against each other and the explainer's files.
 * @param {string} file tree.toml
 * @param {Record<string, unknown>} fileNames the explainer's `files`
 * @returns {RawRow[]}
 */
export function rows(file, fileNames) {
  const raw = /** @type {{ row?: Array<Record<string, unknown>> }} */ (parse(fs.readFileSync(file, 'utf8'))).row ?? [];
  const found = raw.map((row, i) => {
    const unknown = Object.keys(row).filter((k) => !(k in DEFAULTS)).sort();
    if (unknown.length) throw new ContentError(`${file} row ${i}: unknown keys ${JSON.stringify(unknown)}`);
    const missing = REQUIRED.filter((k) => !(k in row));
    if (missing.length) throw new ContentError(`${file} row ${i}: missing ${missing.join(', ')}`);
    for (const [key, value] of Object.entries(row)) {
      const want = typeof DEFAULTS[/** @type {keyof RawRow} */ (key)];
      if (typeof value !== want) throw new ContentError(`${file} row ${i}: ${key} is not a ${want}`);
    }
    return /** @type {RawRow} */ ({ ...DEFAULTS, ...row });
  });
  const home = path.dirname(file);
  for (const row of found) {
    if (row.sample && !fs.existsSync(path.join(home, row.sample))) {
      throw new ContentError(`${file}: ${row.name}: no sample ${row.sample}`);
    }
    if (row.read && !(row.read in fileNames)) {
      throw new ContentError(`${file}: ${row.name}: read ${JSON.stringify(row.read)} is not in files`);
    }
    if ((row.read || row.href || row.default) && !row.sample) {
      throw new ContentError(`${file}: ${row.name}: read, href and default need a sample`);
    }
    if (row.read && row.href) {
      throw new ContentError(`${file}: ${row.name}: read and href both name the preview's link`);
    }
  }
  if (found.filter((r) => r.default).length > 1) throw new ContentError(`${file}: more than one default row`);
  return found;
}

/**
 * What a preview shows of its sample: a CSV as a table, JSON highlighted, anything else as text.
 * @param {string} file
 * @param {number} clip
 * @returns {TreeSample}
 */
function sample(file, clip) {
  const text = fs.readFileSync(file, 'utf8');
  const suffix = path.extname(file);
  if (suffix === '.csv') return { table: csvTable(text, clip) };
  if (JSON_SUFFIXES.includes(suffix)) return { code: highlight(text, 'javascript') };
  return { text };
}

/**
 * The tree as reading/Tree's rows, and the files its `read` rows open. `excerpt` turns an `href`
 * into the dialog entry that shows it.
 * @param {string} name
 * @param {string} file
 * @param {Record<string, unknown>} fileNames
 * @param {string} where the page, for errors
 * @param {number} clip
 * @param {(href: string, base: string) => string} excerpt
 * @returns {{ rows: TreeRow[], read: Set<string> }}
 */
export function treeRows(name, file, fileNames, where, clip, excerpt) {
  let found;
  try {
    found = rows(file, fileNames);
  } catch (error) {
    if (error instanceof ContentError) throw error;
    throw new ContentError(`${where}: tree ${name}: ${/** @type {Error} */ (error).message}`);
  }
  const home = path.dirname(file);
  const out = found.map((row) => {
    /** @type {TreeRow} */
    const shown = { name: row.name, depth: row.depth, kind: row.kind, size: row.size };
    if (row.muted) shown.muted = true;
    if (row.default) shown.default = true;
    if (row.sample) {
      shown.why = escape(row.why);
      shown.sample = sample(path.join(home, row.sample), clip);
    }
    if (row.read) shown.open = row.read;
    else if (row.href) shown.open = excerpt(row.href, home);
    return shown;
  });
  return { rows: out, read: new Set(found.filter((r) => r.read).map((r) => r.read)) };
}
