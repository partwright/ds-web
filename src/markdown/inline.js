// Inline content to HTML: markdown-it's tokens rendered in order, with the dialect's own
// meanings for a link, a code span, an image and a run of text. What the reader clicks is drawn
// by the components that own it (Hint, Link, FileChip), rendered to a string here, so this file
// spells no class.
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import Hint from '../components/core/Hint/Hint.svelte';
import Link, { NOTE_MAX } from '../components/core/Link/Link.svelte';
import Quantity from '../components/core/Quantity/Quantity.svelte';
import FileChip from '../components/reading/FileChip/FileChip.svelte';
import { escape } from '../highlight/highlight.js';

/** @typedef {import('markdown-it').Token} Token */

// A fragment, so a link checker leaves `[text](#term:name)` alone.
export const TERM = '#term:';

// A number and its unit, in prose: 3 mm, 12%, 220 W, and numbers joined by ×, x or – before one
// unit as one run: 76 × 80 × 5.1 mm, 5–10 min. Not inside a word on either side.
export const QUANTITY =
  /(?<![\p{L}\p{N}_.,])\d[\d.,]*(?:\s?[×x–]\s?\d[\d.,]*)*\s?(?:mAh|mm|cm|kg|min|rpm|m|g|°|%|h|s|W|V|A)(?![\p{L}\p{N}_])/gu;

/**
 * A component's markup as a string; `html` is its children, already rendered.
 * @param {unknown} component a Svelte component
 * @param {Record<string, unknown>} props
 * @param {string} [html]
 * @param {string} [idPrefix] unique per call, for a component that names its own ids
 */
export function draw(component, props, html, idPrefix) {
  const children = html === undefined ? undefined : createRawSnippet(() => ({ render: () => html }));
  const drawn = /** @type {import('svelte').Component<Record<string, unknown>>} */ (component);
  return render(drawn, { props: { ...props, ...(children ? { children } : {}) }, idPrefix }).body;
}

/**
 * The text of inline tokens, as a reader sees it: what a table head or a chip's name shows.
 * @param {Token[]} tokens
 * @returns {string}
 */
export function textOf(tokens) {
  return tokens
    .map((t) => {
      if (t.type === 'text' || t.type === 'code_inline') return t.content;
      if (t.type === 'softbreak' || t.type === 'hardbreak') return ' ';
      if (t.type === 'image') return textOf(t.children ?? []);
      return '';
    })
    .join('');
}

/**
 * Where a link_open's link_close is.
 * @param {Token[]} tokens
 * @param {number} i
 */
function closing(tokens, i) {
  let depth = 0;
  for (let j = i; j < tokens.length; j++) {
    if (tokens[j].type === 'link_open') depth++;
    else if (tokens[j].type === 'link_close' && --depth === 0) return j;
  }
  return tokens.length;
}

/**
 * What a page's inline content means beyond plain Markdown. Each hook returns HTML, or null to
 * render the token as markdown-it would.
 * @typedef {object} Hooks
 * @property {(href: string, inner: Token[], render: (t: Token[]) => string, next: Token | undefined, title: string) => string | null} link
 *   `next` is the token after the link, which the hook may trim; `title` is Markdown's, or empty
 * @property {(content: string) => string | null} code
 * @property {(token: Token) => string | null} image
 * @property {(text: string) => string} text
 */

/**
 * @param {import('markdown-it').MarkdownIt} md
 * @param {Token[]} tokens an inline token's children
 * @param {Hooks | null} hooks null for plain Markdown
 * @returns {string}
 */
export function renderInline(md, tokens, hooks) {
  /** @param {Token[]} part */
  const again = (part) => renderInline(md, part, hooks);
  let out = '';
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (hooks && token.type === 'link_open') {
      const end = closing(tokens, i);
      const drawn = hooks.link(
        String(token.attrGet('href') ?? ''),
        tokens.slice(i + 1, end),
        again,
        tokens[end + 1],
        String(token.attrGet('title') ?? ''),
      );
      if (drawn !== null) {
        out += drawn;
        i = end;
        continue;
      }
    }
    if (hooks && token.type === 'code_inline') {
      const drawn = hooks.code(token.content);
      if (drawn !== null) {
        out += drawn;
        continue;
      }
    }
    if (hooks && token.type === 'image') {
      const drawn = hooks.image(token);
      if (drawn !== null) {
        out += drawn;
        continue;
      }
    }
    if (hooks && token.type === 'text') {
      out += hooks.text(token.content);
      continue;
    }
    out += md.renderer.renderInline([token], md.options, {});
  }
  return out;
}

/**
 * One quantity, drawn by core's Quantity.
 * @param {string} run
 */
export const quantity = (run) => draw(Quantity, {}, escape(run));

/**
 * Prose text with its quantities set apart; `quantity` draws one.
 * @param {string} text
 * @param {(run: string) => string} [drawn]
 */
export function quantities(text, drawn = quantity) {
  let out = '';
  let end = 0;
  for (const m of text.matchAll(QUANTITY)) {
    const at = /** @type {number} */ (m.index);
    out += escape(text.slice(end, at)) + drawn(m[0]);
    end = at + m[0].length;
  }
  return out + escape(text.slice(end));
}

/**
 * Link text before its last word, which stays on the line of the mark after it. Markup round the
 * last word stays with it: `[**token**](#term:)` keeps the bold.
 * @param {Token[]} inner
 * @returns {{ before: Token[], word: Token[] }}
 */
export function lastWord(inner) {
  const last = inner[inner.length - 1];
  if (!last || last.type !== 'text' || !last.content.includes(' ')) return { before: [], word: inner };
  const cut = last.content.lastIndexOf(' ');
  return {
    before: [...inner.slice(0, -1), retext(last, last.content.slice(0, cut + 1))],
    word: [retext(last, last.content.slice(cut + 1))],
  };
}

// The marks that may not start a line, as the kit's _CLOSING.
const CLOSING = /^[.,;:!?\u2026)\]\u00bb\u201d]+/u;

/**
 * Takes the closing punctuation off the front of a text token, in place, so a hint's mark and the
 * comma after it stay on one line.
 * @param {Token | undefined} next the token after a link
 * @returns {string} the punctuation taken, as written
 */
export function takeClosing(next) {
  if (!next || next.type !== 'text') return '';
  const found = CLOSING.exec(next.content);
  if (!found) return '';
  next.content = next.content.slice(found[0].length);
  return found[0];
}

/**
 * A copy of a text token with other content.
 * @param {Token} token
 * @param {string} content
 * @returns {Token}
 */
function retext(token, content) {
  return Object.assign(Object.create(Object.getPrototypeOf(token)), token, { content });
}

export { FileChip, Hint, Link, NOTE_MAX };
