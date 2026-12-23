// An explainer's pages to block trees, parsed once for the whole explainer. Port of
// explainer-kit's render.py, ending in `Block[]` per page and the dialog entries the pages open
// instead of HTML.
//
// A marker owns its line: `::cols::`/`::col::`/`::end::` for halves, `::demo <name> [ruled]::`,
// `::more <page>::`, `::aside <page>::`, `::tree <name>::`, `::diagram <name>::`, `::minutes::`, and
// whatever the explainer adds. An unknown one fails the build: a typo would otherwise ship as an empty box.
// Plain Markdown does the rest: a relative link opens a source excerpt or a page, a link to
// `#term:name` is the text and a tap-to-read definition, an image is a figure, a fence tagged
// `html live` is a sandboxed frame.
import fs from 'node:fs';
import path from 'node:path';
import * as components from '../components/index.js';
import { KIND, lines, numbered, resolve, splitLines } from '../highlight/code.js';
import { ExcerptError, isRelative, load as loadExcerpt } from '../highlight/excerpt.js';
import { bySuffix, csvTable, highlighterFor, JSON_SUFFIXES } from '../highlight/files.js';
import { escape, highlight } from '../highlight/highlight.js';
import { KOTLIN } from '../highlight/kotlin.js';
import { define } from './define.js';
import { diagramProps } from './diagrams.js';
import { ContentError } from './errors.js';
import { draw, FileChip, Hint, Link, NOTE_MAX, quantities, renderInline, lastWord, takeClosing, TERM, textOf } from './inline.js';
import { pageMarkdown, plainMarkdown, TOKENS } from './markdown.js';
import { treeRows } from './tree.js';

/** @typedef {import('markdown-it').Token} Token */
/** @typedef {import('../types.js').Block} Block */
/** @typedef {import('../types.js').Entry} Entry */
/** @typedef {import('../types.js').EntryBody} EntryBody */
/** @typedef {import('../types.js').ReadingPage} ReadingPage */
/** @typedef {import('./define.js').Defined} Defined */
/** @typedef {import('../highlight/code.js').Definition} Definition */
/** @typedef {import('../highlight/code.js').CodeIndex} CodeIndex */

export const MARKERS = Object.freeze(['cols', 'col', 'end', 'demo', 'more', 'aside', 'tree', 'diagram', 'minutes']);
// What `::demo <name> <flag>::` may ask for: the ruled look, a section of the sheet.
export const DEMO_FLAGS = Object.freeze({ RULED: 'ruled' });
// Image types a figure inlines; SVG too, as an <img>, where its scripts do not run.
export const FIGURE_TYPES = Object.freeze({
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
});
const LIVE = 'live';
// Fences highlighted by the kit's own tokenizer where the highlighter has none.
/** @type {Record<string, import('../highlight/code.js').Language>} */
const OWN_FENCES = { kotlin: KOTLIN, kt: KOTLIN };
const TITLE_LINE = /^## (.+)$/m;
// What a reader does not read: marker lines, link targets, markup characters.
const UNREAD = /^::.*::$|\(#[^)]*\)|[#*|`[\]]/gm;
const DEMOS = /^(?:export )?const DEMOS = \{([\s\S]*?)^\};/m;
const DEMO_KEY = /^\s*(?:'([\w-]+)'|([A-Za-z_]\w*))\s*:/gm;

/**
 * @typedef {object} Page
 * @property {string} id
 * @property {string} title
 * @property {string} body Markdown after its `## ` title
 */

/**
 * How long a page takes to read, rounded up to a whole minute.
 * @param {string} body
 * @param {number} wordsPerMinute
 */
export function readingMinutes(body, wordsPerMinute) {
  const words = body.replace(UNREAD, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

/**
 * The pages the explainer lists, in its order, then its asides; a page file it does not list is an
 * error.
 * @param {Defined} ex
 * @returns {Page[]}
 */
export function loadPages(ex) {
  const ids = [...ex.pages, ...ex.asides];
  const twice = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))].sort();
  if (twice.length) throw new ContentError(`pages listed twice: ${JSON.stringify(twice)}`);
  if (!ex.pages.includes(ex.overview)) throw new ContentError(`overview '${ex.overview}' is not a page`);
  checkUnder(ex);
  const stray = fs
    .readdirSync(ex.content)
    .filter((name) => name.endsWith('.md'))
    .map((name) => name.slice(0, -3))
    .filter((id) => !ids.includes(id))
    .sort();
  if (stray.length) throw new ContentError(`${ex.content}: page files not in pages: ${JSON.stringify(stray)}`);
  return ids.map((id) => {
    const file = path.join(ex.content, `${id}.md`);
    if (!fs.existsSync(file)) throw new ContentError(`page '${id}': no ${file}`);
    const text = fs.readFileSync(file, 'utf8');
    const title = TITLE_LINE.exec(text);
    if (!title) throw new ContentError(`${path.basename(file)}: no \`## \` title`);
    return { id, title: title[1], body: text.slice(title.index + title[0].length) };
  });
}

/**
 * Two levels and no more: a second-level page is a listed page under one first-level page.
 * @param {Defined} ex
 */
function checkUnder(ex) {
  const kids = Object.values(ex.under).flat();
  const bad = [
    ...[...Object.keys(ex.under), ...kids].filter((id) => !ex.pages.includes(id)),
    ...kids.filter((id, i) => kids.indexOf(id) !== i || id in ex.under),
  ];
  if (bad.length) throw new ContentError(`under: not a page, or not on one level: ${JSON.stringify([...new Set(bad)].sort())}`);
}

/**
 * The keys of the script's `DEMOS` table: a page may only name a demo the script draws.
 * @param {string} js
 * @param {string} [where]
 * @returns {Set<string>}
 */
export function demoNames(js, where = 'demos') {
  const table = DEMOS.exec(js);
  if (!table) throw new ContentError(`${where}: no \`export const DEMOS = {...};\` table`);
  return new Set([...table[1].matchAll(DEMO_KEY)].map((m) => m[1] ?? m[2]));
}

/**
 * Parses every page and remembers what they opened: only that becomes a dialog entry.
 */
export class Pipeline {
  /** @param {import('../types.js').Explainer} explainer */
  constructor(explainer) {
    const ex = define(explainer);
    this.ex = ex;
    const clash = MARKERS.filter((name) => name in ex.markers).sort();
    if (clash.length) throw new ContentError(`markers the kit owns: ${JSON.stringify(clash)}`);
    const missing = Object.entries(ex.files)
      .filter(([, file]) => !fs.existsSync(file) || !fs.statSync(file).isFile())
      .map(([name]) => name)
      .sort();
    if (missing.length) throw new ContentError(`files that do not exist: ${JSON.stringify(missing)}`);
    if (ex.demoStyles && !fs.existsSync(ex.demoStyles)) throw new ContentError(`demoStyles: ${ex.demoStyles} does not exist`);
    /** @type {Set<string>} */
    this.demos = ex.demos ? demoNames(fs.readFileSync(ex.demos, 'utf8'), path.basename(ex.demos)) : new Set();
    /** @type {Map<string, { index: CodeIndex, links: Map<string, Definition> }>} fence to its index */
    this.indexes = new Map(ex.code.map((index) => [index.language.fence, { index, links: resolve(index) }]));
    this.md = pageMarkdown();
    this.plain = plainMarkdown();
    const loaded = loadPages(ex);
    this.pages = loaded.filter((p) => ex.pages.includes(p.id));
    /** @type {Map<string, Page>} pages the dialog shows */
    this.asides = new Map(loaded.filter((p) => ex.asides.includes(p.id)).map((p) => [p.id, p]));
    /** @type {Set<string>} */
    this.opened = new Set();
    // Only a tab can be linked to.
    this.titles = new Map(this.pages.map((p) => [p.id, p.title]));
    /** @type {Map<string, Entry>} in the order pages opened them */
    this.entries = new Map();
    // Hint cards need ids unique across the whole file.
    this.terms = 0;
    this.notes = 0;
    this.where = '';
    this.body = '';
  }

  /** @returns {ReadingPage[]} every page, each with the entries it opened first */
  parse() {
    /** @type {Set<string>} */
    const placed = new Set();
    // First, so its entry rides in the first page.
    if (this.ex.glossary) this.aside(this.ex.glossary, true);
    const pages = this.pages.map((page) => {
      const parsed = this.page(page);
      parsed.entries = [...this.entries.values()].filter((e) => !placed.has(e.key));
      for (const entry of parsed.entries) placed.add(entry.key);
      return parsed;
    });
    const unopened = [...this.asides.keys()].filter((id) => !this.opened.has(id)).sort();
    if (unopened.length) throw new ContentError(`asides no page opens: ${JSON.stringify(unopened)}`);
    return pages;
  }

  /**
   * An aside's page as a dialog entry: the whole of it, or what follows its summary paragraph.
   * @param {string} id
   * @param {boolean} [whole]
   * @returns {string} the summary's inline HTML, empty for a whole page
   */
  aside(id, whole = false) {
    const page = /** @type {Page} */ (this.asides.get(id));
    // Its hints' ids are drawn once.
    if (this.opened.has(id)) throw new ContentError(`${this.where}: aside '${id}' is opened twice`);
    this.opened.add(id);
    const { where, body } = this;
    this.where = id;
    this.body = page.body;
    const blocks = this.blocks(this.md.parse(page.body, {}));
    this.where = where;
    this.body = body;
    const first = blocks[0];
    if (!whole && (first?.type !== 'paragraph' || blocks.length < 2)) {
      throw new ContentError(`${id}: an aside opens with its summary paragraph, then the text behind the button`);
    }
    this.entry(id, page.title, () => ({ kind: 'page', blocks: whole ? blocks : blocks.slice(1) }));
    return !whole && first.type === 'paragraph' ? first.html : '';
  }

  /**
   * @param {Page} page
   * @returns {ReadingPage}
   */
  page(page) {
    this.where = page.id;
    this.body = page.body;
    const blocks = this.blocks(this.md.parse(page.body, {}));
    const overview = page.id === this.ex.overview;
    /** @type {ReadingPage} */
    const parsed = {
      id: page.id,
      title: page.title,
      label: this.ex.labels[page.id] ?? page.title,
      overview,
      blocks,
      entries: [],
    };
    const parent = Object.keys(this.ex.under).find((top) => this.ex.under[top].includes(page.id));
    if (parent) parsed.under = parent;
    const first = blocks[0];
    if (overview && this.ex.overviewLede && first?.type === 'paragraph') {
      parsed.lede = first.html;
      parsed.blocks = blocks.slice(1);
    }
    return parsed;
  }

  get languages() {
    return [...this.indexes.values()].map(({ index }) => index.language);
  }

  /**
   * @param {string} key
   * @param {string} title
   * @param {() => EntryBody} body made only the first time
   */
  entry(key, title, body) {
    if (!this.entries.has(key)) this.entries.set(key, { key, title, body: body() });
    return key;
  }

  /**
   * The entry an excerpt link opens, its lines read now.
   * @param {string} href
   * @param {string} base
   * @param {string} where
   */
  excerpt(href, base, where) {
    let found;
    try {
      found = loadExcerpt(href, base, this.languages, this.ex.publicCheckouts);
    } catch (error) {
      if (error instanceof ExcerptError) throw new ContentError(`${where}: link ${href}: ${error.message}`);
      throw error;
    }
    const { title, lines: shown, first } = found;
    return this.entry(title, title, () => ({ kind: 'source', lines: shown, first }));
  }

  /**
   * A file of `files`, rendered by its suffix for the dialog.
   * @param {string} name
   */
  file(name) {
    return this.entry(name, name, () => {
      const file = this.ex.files[name];
      const text = fs.readFileSync(file, 'utf8');
      const suffix = path.extname(file).toLowerCase();
      if (suffix === '.md') return { kind: 'doc', blocks: this.blocks(this.plain.parse(text, {}), true) };
      if (suffix === '.csv') return { kind: 'table', ...csvTable(text) };
      if (JSON_SUFFIXES.includes(suffix)) return { kind: 'code', tokens: highlight(text, 'javascript') };
      const language = bySuffix(this.languages).get(suffix);
      if (language) return { kind: 'source', ...numbered(lines(language.tokens(text))) };
      const lang = highlighterFor(suffix.slice(1));
      return { kind: 'code', tokens: lang ? highlight(text, lang) : escape(text) };
    });
  }

  /**
   * A source a code link opens: the whole file, numbered, so the dialog can mark the line.
   * @param {Definition} link
   * @param {CodeIndex} index
   */
  source(link, index) {
    this.entry(link.path, link.path, () => ({
      kind: 'source',
      ...numbered(lines(index.language.tokens(fs.readFileSync(path.join(index.base, link.path), 'utf8')))),
    }));
  }

  // --- blocks --------------------------------------------------------------

  /**
   * Block tokens to the tree; `plain` for a file a dialog shows, which has no dialect.
   * @param {Token[]} tokens
   * @param {boolean} [plain]
   * @returns {Block[]}
   */
  blocks(tokens, plain = false) {
    /** @type {Block[]} */
    const out = [];
    let i = 0;
    /**
     * Tokens up to the matching close of the one at `i`.
     * @param {string} open
     * @param {string} close
     */
    const inside = (open, close) => {
      let depth = 0;
      for (let j = i; j < tokens.length; j++) {
        if (tokens[j].type === open) depth++;
        else if (tokens[j].type === close && --depth === 0) return j;
      }
      return tokens.length;
    };
    while (i < tokens.length) {
      const token = tokens[i];
      switch (token.type) {
        case 'paragraph_open': {
          const inline = tokens[i + 1];
          if (!plain && token.meta?.figures) out.push(this.figures(inline.children ?? []));
          else {
            const html = this.inline(inline.children ?? [], plain);
            out.push(token.hidden ? { type: 'paragraph', html, tight: true } : { type: 'paragraph', html });
          }
          i += 3;
          continue;
        }
        case 'heading_open':
          out.push({ type: 'heading', level: Number(token.tag.slice(1)), html: this.inline(tokens[i + 1].children ?? [], plain) });
          i += 3;
          continue;
        case 'bullet_list_open':
        case 'ordered_list_open': {
          const end = inside(token.type, token.type.replace('_open', '_close'));
          /** @type {Block[][]} */
          const items = [];
          for (let j = i + 1; j < end; ) {
            let depth = 0;
            let k = j;
            for (; k < end; k++) {
              if (tokens[k].type === 'list_item_open') depth++;
              else if (tokens[k].type === 'list_item_close' && --depth === 0) break;
            }
            items.push(this.blocks(tokens.slice(j + 1, k), plain));
            j = k + 1;
          }
          const ordered = token.type === 'ordered_list_open';
          const start = Number(token.attrGet('start') ?? 1);
          out.push(ordered && start !== 1 ? { type: 'list', ordered, start, items } : { type: 'list', ordered, items });
          i = end + 1;
          continue;
        }
        case 'blockquote_open': {
          const end = inside('blockquote_open', 'blockquote_close');
          out.push({ type: 'quote', blocks: this.blocks(tokens.slice(i + 1, end), plain) });
          i = end + 1;
          continue;
        }
        case 'table_open': {
          const end = inside('table_open', 'table_close');
          out.push(this.table(tokens.slice(i + 1, end), plain));
          i = end + 1;
          continue;
        }
        case TOKENS.COLS_OPEN: {
          // The dialog is one column to read down; two halves there are two texts side by side.
          if (this.asides.has(this.where)) throw new ContentError(`${this.where}: an aside is one column, no ::cols::`);
          const end = inside(TOKENS.COLS_OPEN, TOKENS.COLS_CLOSE);
          /** @type {Block[][]} */
          const columns = [];
          for (let j = i + 1; j < end; ) {
            let k = j;
            while (tokens[k].type !== TOKENS.COL_CLOSE) k++;
            columns.push(this.blocks(tokens.slice(j + 1, k), plain));
            j = k + 1;
          }
          // A section is full width or two halves, so its heading spans what it heads.
          if (columns.length > 2) throw new ContentError(`${this.where}: ::cols:: holds two halves, not ${columns.length}`);
          out.push({ type: 'cols', columns });
          i = end + 1;
          continue;
        }
        case TOKENS.MARKER:
          for (const block of this.marker(String(token.meta?.name), token.meta?.arg ? String(token.meta.arg) : null, token.meta?.flag ? String(token.meta.flag) : null)) {
            const last = out[out.length - 1];
            // Adjacent more-links share one row: a row each would stack them a line apart.
            if (block.type === 'more' && last?.type === 'more') last.links.push(...block.links);
            else out.push(block);
          }
          break;
        case 'fence':
          out.push(plain ? { type: 'code', lang: token.info.trim(), tokens: escape(token.content), wrap: false } : this.fence(token));
          break;
        case 'code_block':
          out.push({ type: 'code', lang: '', tokens: escape(token.content), wrap: true });
          break;
        case 'hr':
          out.push({ type: 'rule' });
          break;
        case 'html_block':
          out.push({ type: 'html', html: token.content });
          break;
        default:
          throw new Error(`${this.where}: no block for markdown-it's ${token.type}`);
      }
      i++;
    }
    return out;
  }

  /**
   * @param {Token[]} tokens between table_open and table_close
   * @param {boolean} plain
   * @returns {Block}
   */
  table(tokens, plain) {
    /** @type {string[]} */
    const head = [];
    /** @type {string[][]} */
    const rows = [];
    let body = false;
    for (const token of tokens) {
      if (token.type === 'tbody_open') body = true;
      else if (token.type === 'tr_open' && body) rows.push([]);
      else if (token.type === 'inline') {
        // Heads are text: each also labels its column's cells on a phone.
        if (!body) head.push(textOf(token.children ?? []).trim());
        else rows[rows.length - 1].push(this.inline(token.children ?? [], plain));
      }
    }
    return { type: 'table', head, rows, labels: this.ex.tables };
  }

  /**
   * @param {string} name
   * @param {string | null} arg
   * @param {string | null} [flag] only a demo takes one
   * @returns {Block[]}
   */
  marker(name, arg, flag = null) {
    const ex = this.ex;
    const unknown = () =>
      new ContentError(`${this.where}: unknown marker ::${[name, arg, flag].filter(Boolean).join(' ')}::`);
    const inAside = this.asides.has(this.where);
    if (name === 'demo' && arg !== null && this.demos.has(arg)) {
      // The dialog shows a clone, which no demo script ever sees.
      if (inAside) throw new ContentError(`${this.where}: a demo cannot run in an aside`);
      if (flag !== null && flag !== DEMO_FLAGS.RULED) throw unknown();
      return [{ type: 'demo', name: arg, ruled: flag === DEMO_FLAGS.RULED }];
    }
    if (flag !== null) throw unknown();
    if (name === 'more' && arg !== null) {
      const title = this.titles.get(arg);
      if (title === undefined) throw unknown();
      return [{ type: 'more', links: [{ href: `#${arg}`, label: ex.words.more.replaceAll('{title}', title) }] }];
    }
    if (name === 'aside' && arg !== null && this.asides.has(arg) && arg !== ex.glossary && !inAside) {
      return [{ type: 'aside', entry: arg, summary: this.aside(arg), label: ex.words.aside, more: ex.words.expand }];
    }
    if (name === 'tree' && arg !== null && arg in ex.trees) {
      const file = ex.trees[arg];
      const { rows, read } = treeRows(arg, file, ex.files, this.where, ex.previewCellChars, (href, base) =>
        this.excerpt(href, base, `${this.where}: tree ${arg}`),
      );
      for (const name of read) this.file(name);
      return [{ type: 'tree', name: arg, rows }];
    }
    if (name === 'diagram' && arg !== null && arg in ex.diagrams) {
      return [{ type: 'diagram', ...diagramProps(arg, ex.diagrams[arg], ex.diagramMinScale) }];
    }
    if (name === 'minutes' && arg === null) {
      return [{ type: 'minutes', minutes: readingMinutes(this.body, ex.wordsPerMinute), words: ex.words.minutes }];
    }
    const custom = MARKERS.includes(name) ? undefined : ex.markers[name];
    if (!custom) throw unknown();
    const result = custom(arg);
    if (typeof result === 'string') return this.blocks(this.md.parse(result, {}));
    if (!result || typeof result !== 'object' || !(result.component in components)) {
      throw new ContentError(`${this.where}: ::${name}:: returned ${JSON.stringify(result)}, not Markdown or a known component`);
    }
    return [{ type: 'component', name: result.component, props: result.props ?? {} }];
  }

  // --- leaves --------------------------------------------------------------

  /**
   * @param {Token[]} kids an inline token of only images
   * @returns {Block}
   */
  figures(kids) {
    const images = kids.filter((k) => k.type === 'image');
    return {
      type: 'figures',
      row: images.length > 1,
      figures: images.map((image) => {
        const { src, suffix } = this.figureFile(image);
        const title = image.attrGet('title');
        return {
          src,
          alt: textOf(image.children ?? []),
          ...(title ? { caption: String(title) } : {}),
          ...(suffix === '.svg' ? { svg: true } : {}),
        };
      }),
    };
  }

  /**
   * An image beside the page, inlined as a data URI.
   * @param {Token} image
   */
  figureFile(image) {
    const src = decodeURIComponent(String(image.attrGet('src') ?? ''));
    if (!src || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(src) || src.startsWith('/')) {
      throw new ContentError(`${this.where}: figure ${src}: not a file beside the page`);
    }
    const suffix = path.extname(src).toLowerCase();
    const mime = /** @type {Record<string, string>} */ (FIGURE_TYPES)[suffix];
    if (!mime) {
      throw new ContentError(`${this.where}: figure ${src}: ${suffix || 'no suffix'} is not one of ${Object.keys(FIGURE_TYPES).join(', ')}`);
    }
    const file = path.normalize(path.join(this.ex.content, src));
    if (!fs.existsSync(file)) throw new ContentError(`${this.where}: figure ${src}: no file ${file}`);
    return { src: `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`, suffix };
  }

  /**
   * @param {Token} token
   * @returns {Block}
   */
  fence(token) {
    const words = token.info.split(/\s+/).filter(Boolean);
    const lang = words[0] ?? '';
    const code = token.content;
    if (words.slice(1).includes(LIVE)) {
      if (lang !== 'html') throw new ContentError(`${this.where}: \`${LIVE}\` fences are \`html ${LIVE}\``);
      return this.live(code);
    }
    const indexed = this.indexes.get(lang);
    if (indexed) {
      const found = [...indexed.index.language.tokens(code.replace(/\n$/, ''))];
      this.checkUnlinked(found, indexed.links);
      for (const t of found) {
        const link = t.kind === KIND.IDENT ? indexed.links.get(t.text) : undefined;
        if (link) this.source(link, indexed.index);
      }
      return { type: 'code', lang, tokens: lines(found, indexed.links).join('\n'), wrap: false };
    }
    const own = OWN_FENCES[lang];
    if (own) return { type: 'code', lang, tokens: lines(own.tokens(code.replace(/\n$/, ''))).join('\n'), wrap: false };
    const name = highlighterFor(lang);
    const tokens = name ? highlight(code.replace(/\n$/, ''), name) : escape(code.replace(/\n$/, ''));
    return { type: 'code', lang, tokens, wrap: true };
  }

  /**
   * A frame live.js fills from the source beside it, so the snippet exists once.
   * @param {string} code
   * @returns {Block}
   */
  live(code) {
    const missing = this.ex.frameStyles.filter((sheet) => !fs.existsSync(sheet));
    if (missing.length) throw new ContentError(`frame style ${missing[0]} does not exist`);
    const styles = this.ex.frameStyles.map((sheet) => fs.readFileSync(sheet, 'utf8')).join('\n');
    const shown = splitLines(highlight(code, 'html'));
    if (shown.length && !shown[shown.length - 1]) shown.pop();
    return { type: 'live', code, lines: shown, title: this.ex.words.live, ...(styles ? { styles } : {}) };
  }

  /**
   * A renamed or deleted definition would otherwise ship as plain text.
   * @param {import('../highlight/code.js').Token[]} found
   * @param {Map<string, Definition>} links
   */
  checkUnlinked(found, links) {
    const external = this.ex.external;
    if (external === null) return;
    const stray = [
      ...new Set(
        found
          .filter((t) => t.kind === KIND.IDENT && /^\p{Lu}/u.test(t.text) && !links.has(t.text) && !external.has(t.text))
          .map((t) => t.text),
      ),
    ].sort();
    if (stray.length) {
      throw new ContentError(
        `${this.where}: snippet names ${JSON.stringify(stray)}, defined nowhere or twice in the code roots;` +
          ' fix the snippet, or list a library\'s names in `external`',
      );
    }
  }

  // --- inline ----------------------------------------------------------------

  /**
   * @param {Token[]} tokens
   * @param {boolean} plain
   */
  inline(tokens, plain) {
    if (plain) return renderInline(this.plain, tokens, null);
    return renderInline(this.md, tokens, {
      link: (href, inner, again, next, title) => this.link(href, inner, again, next, title),
      code: (content) => {
        if (!(content in this.ex.files)) return null;
        return draw(FileChip, { name: content, entry: this.file(content) });
      },
      image: (token) => {
        const { src } = this.figureFile(token);
        return `<img src="${escape(src)}" alt="${escape(textOf(token.children ?? []))}">`;
      },
      text: (text) => quantities(text),
    });
  }

  /**
   * A `#term:` link is its text and a hint; a page's file opens its tab; another relative link
   * opens a source excerpt. Anything else is a Link, its title the note behind a mark after it.
   * @param {string} href
   * @param {Token[]} inner
   * @param {(tokens: Token[]) => string} again
   * @param {Token | undefined} next the token after the link
   * @param {string} raw Markdown's title
   * @returns {string | null}
   */
  link(href, inner, again, next, raw) {
    // A reference definition's title wraps over lines; the reader sees one run of words.
    const title = raw.replace(/\s+/g, ' ').trim();
    if (title && !/^https?:/.test(href)) {
      throw new ContentError(`${this.where}: a note on ${href}: only an http(s) link shows one`);
    }
    if (title.length > NOTE_MAX) {
      throw new ContentError(`${this.where}: the note on ${href} runs ${title.length} characters, past ${NOTE_MAX}`);
    }
    if (href.startsWith(TERM)) return this.term(decodeURIComponent(href.slice(TERM.length)), inner, again, next);
    if (!isRelative(href)) {
      if (!title) return draw(Link, { href }, again(inner));
      this.notes++;
      const tail = takeClosing(next);
      return draw(Link, { href, note: title, tail: escape(tail), label: this.ex.words.note }, again(inner), `link-${this.notes}`);
    }
    const content = path.normalize(this.ex.content);
    const target = path.normalize(path.join(content, decodeURIComponent(href)));
    const id = path.basename(target, '.md');
    if (path.dirname(target) === content && target.endsWith('.md') && this.titles.has(id)) {
      return draw(Link, { href: `#${id}` }, again(inner));
    }
    const entry = this.excerpt(href, content, this.where);
    const code = inner.length === 1 && inner[0].type === 'code_inline';
    return draw(FileChip, { name: textOf(inner), entry, code });
  }

  /**
   * @param {string} named the term after `#term:`, or empty when the text is the term
   * @param {Token[]} inner
   * @param {(tokens: Token[]) => string} again
   * @param {Token | undefined} next its closing punctuation joins the mark's line
   */
  term(named, inner, again, next) {
    const written = named || textOf(inner);
    const found = Object.keys(this.ex.terms).find((k) => k.toLowerCase() === written.toLowerCase());
    if (found === undefined) throw new ContentError(`${this.where}: unknown term '${written}'`);
    this.terms++;
    const { before, word } = lastWord(inner);
    const card = `<span><strong>${escape(found)}</strong> — ${escape(this.ex.terms[found])}</span>`;
    const label = this.ex.words.term.replaceAll('{term}', found);
    const tail = escape(takeClosing(next));
    return again(before) + draw(Hint, { word: again(word), tail, label }, card, `term-${this.terms}`);
  }
}
