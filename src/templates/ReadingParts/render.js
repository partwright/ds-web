// `parts.json` back into a page in the site's Chrome, for a host that renders explainers it did
// not build: the homepage reads each explainer's parts, adds its `chrome`, and wraps them here.
import { jsonScript } from '../Reading/render.js';
import ReadingParts from './ReadingParts.svelte';

/** @typedef {import('../../types.js').ReadingPartsDocument} Parts */

/**
 * @param {unknown} doc
 * @returns {Parts}
 */
function asParts(doc) {
  const parts = /** @type {Partial<Parts>} */ (doc);
  for (const key of /** @type {const} */ (['title', 'lede', 'shell', 'pages', 'css', 'js', 'data'])) {
    if (!parts || parts[key] === undefined) throw new Error(`reading-parts: the document has no \`${key}\``);
  }
  return /** @type {Parts} */ (parts);
}

/** @type {import('../index.js').Template<unknown>} */
export default {
  component: /** @type {import('svelte').Component<Record<string, unknown>>} */ (/** @type {unknown} */ (ReadingParts)),
  title: (doc) => asParts(doc).title,
  defaults: (doc) => ({ lang: asParts(doc).chrome?.lang ?? asParts(doc).shell.lang ?? 'en' }),
  props: (doc) => {
    const parts = asParts(doc);
    return {
      // The parts' own title and lede, unless the host names others.
      chrome: { title: parts.title, standfirst: parts.lede, ...parts.chrome },
      pages: parts.pages,
      glossary: parts.glossary,
      search: parts.search,
      contents: parts.shell.parts ?? 'Contents',
      overview: parts.shell.overview ?? 'Overview',
      close: parts.shell.close ?? 'Close',
      data: jsonScript(parts.data),
    };
  },
  script: (doc) => asParts(doc).js,
  // The sheet the explainer shipped: ds.css and its demos' own after it.
  css: (doc) => asParts(doc).css,
};

