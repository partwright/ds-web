// A validated story document to the Story component's props: every decision hang's render.py
// made while writing markup, made here over data instead, so the components only draw.
import { highlight } from '../../highlight/highlight.js';
import { anchor, place, trimSample } from '../../story/layout.js';
import { Layout } from '../../story/model.js';
import { block, inline, words } from '../../markdown/prose.js';

/** @typedef {import('../../types.js').StoryDocument} StoryDocument */
/** @typedef {import('../../types.js').StoryPage} StoryPage */
/** @typedef {import('../../types.js').StoryMedia} StoryMedia */
/** @typedef {import('../../types.js').StoryPicture} StoryPicture */
/** @typedef {import('../../types.js').StoryFacts} StoryFacts */
/** @typedef {import('../../types.js').StoryOptions} StoryOptions */
/** @typedef {import('../../types.js').TreeRow} TreeRow */

// The document's viewer group when nothing names one.
export const DEFAULT_GALLERY = 'story';

/** @param {string} s */
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * @param {StoryFacts} facts
 * @returns {import('../../types.js').StoryFact[]}
 */
const factRows = (facts) => Object.entries(facts).map(([k, v]) => [k, inline(String(v))]);

/**
 * One page's layout and the props its component takes.
 * @typedef {{ layout: import('../../types.js').StoryLayout, props: Record<string, unknown> }} StoryPart
 */

/**
 * @typedef {{ title: string, standfirst: string, date: string, facts: import('../../types.js').StoryFact[] }} StoryHeadProps
 */

/**
 * @param {StoryDocument} doc
 * @param {StoryOptions} options
 * @returns {{ head: StoryHeadProps, pages: StoryPart[], viewer: boolean }}
 */
export function story(doc, options = {}) {
  const { asset = (src) => src, svg, sample, gallery = {} } = options;
  const group = gallery.group ?? DEFAULT_GALLERY;
  let viewer = false;

  /**
   * @param {StoryMedia} m
   * @param {StoryPage} page
   * @param {number} n the page, one-based
   * @param {string} key unique on the page
   * @param {boolean} [own] a comic panel's: read in its row, so it opens the viewer only when its
   *   page or itself names a group, never by the document's
   * @returns {StoryPicture}
   */
  const picture = (m, page, n, key, own = false) => {
    const named = m.gallery ?? page.gallery ?? (own ? false : group);
    if (named) viewer = true;
    const markup = svg && m.src.toLowerCase().endsWith('.svg') ? svg(m.src) : null;
    return {
      // An inlined drawing needs no copy of its file.
      src: markup ? m.src : asset(m.src),
      alt: m.alt,
      aspect: m.aspect,
      caption: inline(m.caption),
      inset: m.inset ? { src: asset(m.inset.src), alt: m.inset.alt } : null,
      svg: markup ?? undefined,
      // The opening picture loads with the title rather than after it.
      eager: n === 1,
      key,
      kind: m.kind,
      full: m.full ? asset(m.full) : '',
      gallery: named || false,
      captionStyle: m.captionStyle ?? page.captionStyle ?? gallery.captionStyle,
    };
  };

  /**
   * @param {import('../../types.js').StoryRow} row
   * @returns {TreeRow}
   */
  const treeRow = (row) => {
    /** @type {TreeRow} */
    const out = { name: row.name, depth: row.depth, kind: row.kind, size: row.size, muted: row.muted, default: row.default };
    if (row.why) out.why = inline(row.why);
    if (row.href) out.title = `<a href="${escape(asset(row.href))}">${escape(row.name)}</a>`;
    if (row.sample && sample) {
      const trimmed = trimSample(row.sample, sample(row.sample));
      if ('table' in trimmed) out.sample = trimmed;
      else out.sample = trimmed.lang ? { code: highlight(trimmed.text, trimmed.lang) } : { text: trimmed.text };
    }
    return out;
  };

  const count = doc.pages.length;
  const pages = doc.pages.map((page, i) => {
    const n = i + 1;
    const id = anchor(page, n);
    const section = {
      id,
      number: place(n, count),
      heading: inline(page.heading),
      text: block(page.text),
      facts: factRows(page.facts),
    };
    const media = page.media.map((m, j) => picture(m, page, n, `${id}m${j + 1}`, page.layout === Layout.COMIC));
    /** @type {Record<string, unknown>} */
    let props;
    switch (page.layout) {
      case Layout.COVER:
      case Layout.SINGLE:
        props = { ...section, media: media[0] };
        break;
      case Layout.SPLIT:
        props = { ...section, media: media[0], side: page.side };
        break;
      case Layout.STRIP:
        props = { ...section, media, aspect: page.aspect, fit: page.fit };
        break;
      case Layout.PAIR:
        props = { ...section, columns: page.columns.map(block), more: page.more.map(inline) };
        break;
      case Layout.TREE:
        props = { ...section, rows: page.rows.map(treeRow) };
        break;
      case Layout.COMIC:
        props = {
          ...section,
          aspect: page.aspect,
          panels: page.media.map((m, j) => ({
            ...media[j],
            span: m.span,
            label: m.label,
            boxes: m.boxes.map((b) => ({ html: inline(b), words: words(b) })),
          })),
        };
        break;
      case Layout.LOG:
        props = { ...section, media, aspect: page.aspect, version: page.version, date: page.date, pending: page.pending };
        break;
      default:
        props = section;
    }
    return { layout: page.layout, props };
  });

  const head = { title: doc.title, standfirst: inline(doc.standfirst), date: doc.date, facts: factRows(doc.facts) };
  return { head, pages, viewer };
}
