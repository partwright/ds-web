// A hand-drawn SVG inlined into the page, so the theme's tokens colour it in both schemes. Port
// of explainer-kit's diagrams.py, ending in reading/Diagram's props.
//
// The build refuses what would break that or the one-file promise: a colour or a style of the
// file's own, script, an external reference. The file is read by a small XML scanner and written
// back from its elements, so ids are prefixed and `d-*` classes renamed on parsed attributes.
import fs from 'node:fs';
import path from 'node:path';
import { escape } from '../highlight/highlight.js';
import { ContentError } from './errors.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const REFUSED_TAGS = new Set(['script', 'style', 'foreignObject', 'image', 'use']);
// Ink comes from the classes; these values defer to them.
const PAINT_OK = new Set(['none', 'currentColor', 'context-stroke', 'context-fill', 'inherit']);
const PAINT = new Set(['fill', 'stroke', 'color', 'stop-color', 'flood-color', 'lighting-color']);
// The drawing classes as docs/reading.md lists them, renamed into Diagram's parts.
const CLASS_PREFIX = 'd-';
const PART_PREFIX = 'ds-diagram__';
const REF = /(url\(#|^#)([^)]+)/g;

/**
 * @typedef {object} Element
 * @property {string} tag with its prefix, as written
 * @property {Array<[string, string]>} attrs values unescaped
 * @property {Array<Element | string>} children a string is raw markup: text, CDATA
 */

const NAME = /[A-Za-z_:][\w.:-]*/y;
const ATTR = /\s+([A-Za-z_:][\w.:-]*)\s*=\s*("([^"]*)"|'([^']*)')/y;
const SKIP = /<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|\s+/y;

/** @param {string} value */
const unescapeXml = (value) =>
  value.replace(/&(lt|gt|quot|apos|amp|#\d+|#x[\da-fA-F]+);/g, (_, e) => {
    const named = /** @type {Record<string, string>} */ ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' });
    if (e in named) return named[e];
    return String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
  });

/**
 * Well-formed XML to elements; an error says where it stopped making sense.
 * @param {string} text
 * @returns {Element}
 */
export function parseXml(text) {
  let i = 0;
  /** @param {RegExp} re */
  const take = (re) => {
    re.lastIndex = i;
    const m = re.exec(text);
    if (m) i = re.lastIndex;
    return m;
  };
  const fail = (/** @type {string} */ why) => {
    const line = text.slice(0, i).split('\n').length;
    throw new Error(`${why}: line ${line}`);
  };
  while (take(SKIP));
  /** @returns {Element} */
  const element = () => {
    if (text[i] !== '<') fail('not an element');
    i++;
    const name = take(NAME)?.[0] ?? fail('no tag name');
    /** @type {Array<[string, string]>} */
    const attrs = [];
    for (let m; (m = take(ATTR)); ) attrs.push([m[1], unescapeXml(m[3] ?? m[4])]);
    take(/\s*/y);
    if (text.startsWith('/>', i)) {
      i += 2;
      return { tag: name, attrs, children: [] };
    }
    if (text[i] !== '>') fail(`unclosed <${name}>`);
    i++;
    /** @type {Array<Element | string>} */
    const children = [];
    while (i < text.length) {
      if (text.startsWith('</', i)) {
        i += 2;
        const close = take(NAME)?.[0];
        if (close !== name) fail(`mismatched tag </${close}> for <${name}>`);
        take(/\s*>/y) ?? fail(`unclosed </${name}`);
        return { tag: name, attrs, children };
      }
      if (text.startsWith('<!--', i)) take(/<!--[\s\S]*?-->/y) ?? fail('unclosed comment');
      else if (text.startsWith('<![CDATA[', i)) children.push((take(/<!\[CDATA\[[\s\S]*?\]\]>/y) ?? fail('unclosed CDATA'))[0]);
      else if (text[i] === '<') children.push(element());
      else children.push((take(/[^<]+/y) ?? fail('text'))[0]);
    }
    return fail(`no </${name}>`);
  };
  const root = element();
  while (take(SKIP));
  if (i < text.length) fail('junk after the root element');
  return root;
}

/**
 * @param {Element} element
 * @yields {Element}
 * @returns {Generator<Element>}
 */
function* walk(element) {
  yield element;
  for (const child of element.children) if (typeof child !== 'string') yield* walk(child);
}

/** @param {string} tag */
const local = (tag) => tag.slice(tag.indexOf(':') + 1);

/**
 * The drawn width; a ContentError for anything the page could not theme or ship.
 * @param {string} text
 * @param {string} where
 * @returns {{ root: Element, width: number, viewBox: string }}
 */
export function check(text, where) {
  let root;
  try {
    root = parseXml(text);
  } catch (error) {
    throw new ContentError(`${where}: not well-formed: ${/** @type {Error} */ (error).message}`);
  }
  const attr = new Map(root.attrs);
  if (root.tag !== 'svg' || attr.get('xmlns') !== SVG_NS) {
    throw new ContentError(`${where}: root is not an <svg> in the SVG namespace`);
  }
  const viewBox = attr.get('viewBox') ?? '';
  const box = viewBox.replace(/,/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (box.length !== 4) throw new ContentError(`${where}: no viewBox: it would not scale`);
  for (const element of walk(root)) {
    const tag = local(element.tag);
    if (REFUSED_TAGS.has(tag)) throw new ContentError(`${where}: <${tag}> is refused`);
    for (const [name, value] of element.attrs) {
      const key = local(name);
      if (key === 'style' || key.startsWith('on')) throw new ContentError(`${where}: <${tag} ${key}=...>: classes only`);
      if (PAINT.has(key) && !PAINT_OK.has(value)) {
        throw new ContentError(`${where}: <${tag} ${key}='${value}'>: ink comes from classes`);
      }
      if (key === 'href' && !value.startsWith('#')) throw new ContentError(`${where}: <${tag}> refers outside the file: ${value}`);
    }
  }
  return { root, width: Number(box[2]), viewBox };
}

/**
 * One attribute as the page gets it: ids and references prefixed, so two diagrams on a page may
 * both name a marker `arrow`, and the drawing classes renamed.
 * @param {string} name
 * @param {string} value
 * @param {string} prefix
 */
function rewrite(name, value, prefix) {
  if (name === 'id') return `${prefix}-${value}`;
  if (name === 'class') {
    return value
      .split(/\s+/)
      .filter(Boolean)
      .map((c) => (c.startsWith(CLASS_PREFIX) ? PART_PREFIX + c.slice(CLASS_PREFIX.length) : c))
      .join(' ');
  }
  return value.replace(REF, (_, ref, id) => `${ref}${prefix}-${id}`);
}

/**
 * @param {Array<Element | string>} children
 * @param {string} prefix
 * @returns {string}
 */
function serialize(children, prefix) {
  return children
    .map((child) => {
      if (typeof child === 'string') return child;
      const attrs = child.attrs.map(([n, v]) => ` ${n}="${escape(rewrite(n, v, prefix))}"`).join('');
      if (!child.children.length) return `<${child.tag}${attrs}/>`;
      return `<${child.tag}${attrs}>${serialize(child.children, prefix)}</${child.tag}>`;
    })
    .join('');
}

/**
 * reading/Diagram's props for the diagram `name`.
 * @param {string} name
 * @param {{ file: string, caption: string }} diagram
 * @param {number} minScale
 */
export function diagramProps(name, diagram, minScale) {
  const where = `diagram ${name} (${path.basename(diagram.file)})`;
  if (!fs.existsSync(diagram.file)) throw new ContentError(`${where}: no such file`);
  const { root, width, viewBox } = check(fs.readFileSync(diagram.file, 'utf8'), where);
  return {
    svg: serialize(root.children, name),
    viewBox,
    width,
    label: diagram.caption || name,
    minScale,
    ...(diagram.caption ? { caption: diagram.caption } : {}),
  };
}
