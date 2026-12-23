// A story's Markdown to HTML: the story dialect from markdown.js, with code drawn by core's Code
// and quantities by core's Quantity, so a story's prose matches an explainer's. Links and the
// rest arrive bare, for Prose's and Label's rules.
import Code from '../components/core/Code/Code.svelte';
import { draw, quantities } from './inline.js';
import { storyMarkdown } from './markdown.js';

const md = storyMarkdown();

/** @typedef {import('markdown-it').RendererRule} Rule */

/** @type {Rule} */
md.renderer.rules.text = (tokens, i) => quantities(tokens[i].content);
/** @type {Rule} */
md.renderer.rules.code_inline = (tokens, i) => draw(Code, { text: tokens[i].content });
/** @type {Rule} */
md.renderer.rules.fence = (tokens, i) => {
  const [lang = ''] = tokens[i].info.trim().split(/\s+/);
  const text = tokens[i].content.replace(/\n$/, '');
  return `${draw(Code, { block: true, wrap: true, text, language: lang || undefined })}\n`;
};
/** @type {Rule} */
md.renderer.rules.code_block = (tokens, i) =>
  `${draw(Code, { block: true, wrap: true, text: tokens[i].content.replace(/\n$/, '') })}\n`;

/**
 * Block Markdown to HTML.
 * @param {string} text
 */
export function block(text) {
  return text ? md.render(text).trim() : '';
}

/**
 * Inline Markdown to HTML.
 * @param {string} text
 */
export function inline(text) {
  return text ? md.renderInline(text).trim() : '';
}

/**
 * What a reader reads in inline Markdown: its text and code, from the source's tokens, with
 * markup and link targets left out.
 * @param {string} text
 */
export function words(text) {
  /** @type {string[]} */
  const out = [];
  /** @param {import('markdown-it').Token[]} tokens */
  const walk = (tokens) => {
    for (const token of tokens) {
      if (token.type === 'text' || token.type === 'code_inline') out.push(token.content);
      else if (token.type === 'softbreak' || token.type === 'hardbreak') out.push(' ');
      if (token.children) walk(token.children);
    }
  };
  walk(md.parseInline(text, {}));
  return out.join('').trim();
}
