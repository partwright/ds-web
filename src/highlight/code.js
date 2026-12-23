// Names in a fenced snippet link to their definition, resolved at build time. Port of
// explainer-kit's code.py.
//
// Only names defined once across an index's roots link: an overload, a method or a name two
// modules share has no single place to point at. A language brings a tokenizer, for highlighting
// and for telling a linkable name from an attribute or a keyword argument, and a definition finder.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defLink } from '../components/reading/SourceView/def.js';
import { escape } from './highlight.js';

/** The highlighter's six roles, plus the two a code link tells apart. */
export const KIND = Object.freeze({
  KEYWORD: 'keyword',
  NAME: 'name',
  STRING: 'string',
  NUMBER: 'number',
  COMMENT: 'comment',
  PUNCT: 'punct',
  // A bare name that may link: not after a dot, not a keyword argument.
  IDENT: 'ident',
  PLAIN: 'plain',
});

/** @typedef {typeof KIND[keyof typeof KIND]} Kind */
/** @typedef {{ kind: Kind, text: string }} Token */

/**
 * @typedef {object} Language
 * @property {string} fence the fenced block's info string
 * @property {string[]} suffixes
 * @property {(code: string) => Iterable<Token>} tokens
 * @property {(source: string) => Iterable<[string, number]>} definitions names a source file
 *   defines, with their 1-based line
 */

/**
 * @typedef {object} Definition
 * @property {string} path relative to the index's base: the dialog entry's key
 * @property {number} line
 */

/**
 * Plain data rather than a class: an explainer module imports this file from its own copy of the
 * package, and the renderer bundles another.
 * @typedef {object} CodeIndex
 * @property {Language} language
 * @property {string[]} roots absolute directories
 * @property {string} base absolute; definitions are named relative to it
 */

/**
 * A directory as a definition writes it: a `file:` URL or a path.
 * @param {URL | string} where
 * @returns {string}
 */
export function toPath(where) {
  // resolve() also drops a URL's trailing slash, so a directory compares equal to its dirname.
  const named = where instanceof URL || where.startsWith('file:') ? fileURLToPath(where) : where;
  return path.resolve(named);
}

/**
 * @param {Language} language
 * @param {Array<URL | string>} roots
 * @param {URL | string} base
 * @returns {CodeIndex}
 */
export function codeIndex(language, roots, base) {
  return { language, roots: roots.map(toPath), base: toPath(base) };
}

/**
 * Every source file under the roots, dot-directories skipped, sorted.
 * @param {CodeIndex} index
 * @returns {string[]}
 */
export function indexFiles(index) {
  /** @type {string[]} */
  const found = [];
  for (const root of index.roots) {
    for (const entry of fs.readdirSync(root, { recursive: true, encoding: 'utf8' })) {
      if (entry.split(path.sep).some((part) => part.startsWith('.'))) continue;
      if (!index.language.suffixes.some((suffix) => entry.endsWith(suffix))) continue;
      const file = path.join(root, entry);
      if (fs.statSync(file).isFile()) found.push(file);
    }
  }
  return found.sort();
}

/**
 * Names defined exactly once across the roots.
 * @param {CodeIndex} index
 * @returns {Map<string, Definition>}
 */
export function resolve(index) {
  /** @type {Map<string, Definition[]>} */
  const found = new Map();
  for (const file of indexFiles(index)) {
    const where = path.relative(index.base, file).split(path.sep).join('/');
    for (const [name, line] of index.language.definitions(fs.readFileSync(file, 'utf8'))) {
      found.set(name, [...(found.get(name) ?? []), { path: where, line }]);
    }
  }
  return new Map([...found].filter(([, defs]) => defs.length === 1).map(([name, defs]) => [name, defs[0]]));
}

/**
 * @param {Token} token
 * @param {string} text
 * @param {Map<string, Definition>} links
 */
function span(token, text, links) {
  if (!text) return '';
  const link = token.kind === KIND.IDENT ? links.get(text) : undefined;
  if (link) return defLink(text, link.path, link.line);
  if (token.kind === KIND.IDENT || token.kind === KIND.PLAIN) return escape(text);
  return `<span class="ds-hl--${token.kind}">${escape(text)}</span>`;
}

/**
 * Highlighted HTML, one string per source line, so a span never crosses a line.
 * @param {Iterable<Token>} tokens
 * @param {Map<string, Definition>} [links]
 * @returns {string[]}
 */
export function lines(tokens, links = new Map()) {
  const out = [''];
  for (const token of tokens) {
    token.text.split('\n').forEach((piece, i) => {
      if (i) out.push('');
      out[out.length - 1] += span(token, piece, links);
    });
  }
  return out;
}

const MARKUP = /(<span[^>]*>|<\/span>|\n)/;

/**
 * Highlighted HTML cut at newlines, a span a comment spans closed and reopened per line. Reads
 * the highlighter's own output, never a page's.
 * @param {string} markup
 * @returns {string[]}
 */
export function splitLines(markup) {
  const out = [''];
  /** @type {string[]} */
  const open = [];
  for (const piece of markup.split(MARKUP)) {
    if (piece === '\n') {
      out[out.length - 1] += '</span>'.repeat(open.length);
      out.push(open.join(''));
      continue;
    }
    if (piece === '</span>') open.pop();
    else if (piece.startsWith('<span')) open.push(piece);
    out[out.length - 1] += piece;
  }
  return out;
}

/**
 * SourceView's props for a file's lines numbered from `first`: a file's final newline ends its
 * last line and opens no line of its own.
 * @param {string[]} sourceLines
 * @param {number} [first]
 * @returns {{ lines: string[], first: number }}
 */
export function numbered(sourceLines, first = 1) {
  const shown = sourceLines.length && !sourceLines[sourceLines.length - 1] ? sourceLines.slice(0, -1) : sourceLines;
  return { lines: shown, first };
}
