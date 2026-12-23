// A relative link to a tracked source file opens its lines in the dialog, embedded at build
// time. Port of explainer-kit's excerpt.py.
//
// Only files git tracks are read, with git run from the file's own directory: the lab is public
// and the checkouts it ignores are private. A tracked symlink is refused, so a link cannot reach
// out.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { numbered } from './code.js';
import { sourceLines } from './files.js';

/** @typedef {import('./code.js').Language} Language */

const FRAGMENT = /^L(\d+)(?:-L(\d+))?$/;
const SYMLINK_MODE = '120000';

/** Why an excerpt cannot ship; the pipeline names the page and link in front of it. */
export class ExcerptError extends Error {
  name = 'ExcerptError';
}

/**
 * A target on disk, not a scheme (http, mailto), a network path or an in-page anchor.
 * @param {string} href
 */
export function isRelative(href) {
  return !(/^[A-Za-z][A-Za-z0-9+.-]*:/.test(href) || href.startsWith('//') || href.startsWith('#'));
}

/**
 * The dialog title, and SourceView's props for the lines `href` names, relative to the directory
 * `base`.
 * @param {string} href
 * @param {string} base
 * @param {Iterable<Language>} languages
 * @param {Iterable<string>} [publicCheckouts] absolute directories
 * @returns {{ title: string, lines: string[], first: number }}
 */
export function load(href, base, languages, publicCheckouts = []) {
  const decoded = decodeURIComponent(href);
  const hash = decoded.indexOf('#');
  const target = hash < 0 ? decoded : decoded.slice(0, hash);
  const fragment = hash < 0 ? '' : decoded.slice(hash + 1);
  if (!target || target.startsWith('/')) throw new ExcerptError('not a relative path to a file');
  const file = path.normalize(path.join(base, target));
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw new ExcerptError(`no file ${file}`);
  const name = tracked(file, [...publicCheckouts]);
  const text = new TextDecoder('utf-8', { fatal: true });
  let source;
  try {
    source = sourceLines(text.decode(fs.readFileSync(file)), path.extname(file), languages);
  } catch (error) {
    if (error instanceof TypeError) throw new ExcerptError(`${file} is not UTF-8 text`);
    throw error;
  }
  if (source.length && !source[source.length - 1]) source = source.slice(0, -1);
  const [first, last] = range(fragment, source.length, file);
  const title = !fragment ? name : `${name}:${first}${last !== first ? `-${last}` : ''}`;
  return { title, ...numbered(source.slice(first - 1, last), first) };
}

/**
 * @param {string} fragment
 * @param {number} total
 * @param {string} file
 * @returns {[number, number]}
 */
function range(fragment, total, file) {
  if (!fragment) return [1, Math.max(total, 1)];
  const found = FRAGMENT.exec(fragment);
  if (!found) throw new ExcerptError(`fragment #${fragment} is not #L<n> or #L<first>-L<last>`);
  const first = Number(found[1]);
  const last = Number(found[2] ?? first);
  if (!(first >= 1 && first <= last && last <= total)) {
    throw new ExcerptError(`lines ${first}-${last} are outside ${path.basename(file)}, which has ${total}`);
  }
  return [first, last];
}

/**
 * @param {string} cwd
 * @param {...string} args
 */
function git(cwd, ...args) {
  const run = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return { code: run.status ?? 1, stdout: run.stdout ?? '' };
}

/**
 * @param {string} inner
 * @param {string} outer
 */
const inside = (inner, outer) => {
  const rel = path.relative(outer, inner);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
};

/**
 * The file's path from its repository root; a file git does not track is an error.
 * @param {string} file
 * @param {string[]} publicCheckouts
 */
function tracked(file, publicCheckouts) {
  const here = path.dirname(file);
  const listed = git(here, 'ls-files', '-z', '-s', '--error-unmatch', '--full-name', '--', path.basename(file));
  if (listed.code) throw new ExcerptError(`${file} is not tracked by git (run from its own directory)`);
  const entry = listed.stdout.replace(/\0+$/, '');
  const tab = entry.indexOf('\t');
  const mode = entry.slice(0, tab).split(' ')[0];
  if (mode === SYMLINK_MODE || fs.lstatSync(file).isSymbolicLink()) throw new ExcerptError(`${file} is a symlink`);
  const real = fs.realpathSync(file);
  const declared = publicCheckouts.some((p) => fs.existsSync(p) && inside(real, fs.realpathSync(p)));
  if (ignoredCheckout(here) && !declared) {
    throw new ExcerptError(`${file} sits in a checkout the enclosing repository ignores`);
  }
  return entry.slice(tab + 1);
}

/** @type {Map<string, boolean>} */
const IGNORED = new Map();

/**
 * A private checkout nested in a public repo has its own git, so ask the outer one.
 * @param {string} directory
 */
function ignoredCheckout(directory) {
  const cached = IGNORED.get(directory);
  if (cached !== undefined) return cached;
  const top = git(directory, 'rev-parse', '--show-toplevel').stdout.trim();
  const outer = git(path.dirname(top), 'rev-parse', '--show-toplevel');
  const ignored = outer.code === 0 && git(outer.stdout.trim(), 'check-ignore', '-q', '--', top).code === 0;
  IGNORED.set(directory, ignored);
  return ignored;
}
