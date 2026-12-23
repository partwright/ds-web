// An explainer definition to the standalone page, and to `parts.json` for a host page that
// brings its own shell. The definition is parsed once per document, however many outputs ask.
import fs from 'node:fs';
import { render } from 'svelte/server';
import { Pipeline } from '../../markdown/pipeline.js';
import { hiddenAtFirst } from './groups.js';
import Reading from './Reading.svelte';
import ReadingSection from './ReadingSection.svelte';

/** @typedef {import('../../markdown/define.js').Defined} Defined */
/** @typedef {import('../../types.js').ReadingPage} ReadingPage */

// Last in the page's one module, after the demos: their table is in scope there.
const MOUNT = 'mountDemos(DEMOS);\n';

// An empty icon: the offline file asks no server for /favicon.ico, so its console stays clean.
export const NO_ICON = 'data:,';

/** @typedef {{ ex: Defined, pages: ReadingPage[], glossary?: { id: string, label: string } }} Parsed */

/**
 * The search button's words and its hits per group.
 * @param {Defined} ex
 * @returns {import('../../types.js').SearchWords}
 */
export const searchOf = (ex) => ({
  label: ex.words.search,
  placeholder: ex.words.searchHint,
  none: ex.words.searchNone,
  more: ex.words.searchMore,
  top: ex.searchHits,
});

/** @type {WeakMap<object, Parsed>} */
const PARSED = new WeakMap();

/**
 * @param {unknown} doc
 * @returns {Parsed}
 */
export function parse(doc) {
  const key = /** @type {object} */ (doc);
  let found = PARSED.get(key);
  if (!found) {
    const pipeline = new Pipeline(/** @type {import('../../types.js').Explainer} */ (doc));
    found = { ex: pipeline.ex, pages: pipeline.parse(), glossary: glossaryOf(pipeline) };
    PARSED.set(key, found);
  }
  return found;
}

/**
 * The JSON element a demo reads: `</` inside it would end the element early.
 * @param {unknown} data
 */
export const jsonScript = (data) =>
  `<script type="application/json" id="data">${JSON.stringify(data).replaceAll('</', '<\\/')}</script>`;

/**
 * The glossary's opener: the entry's key and the word on the button.
 * @param {Pipeline} pipeline
 */
function glossaryOf(pipeline) {
  const id = pipeline.ex.glossary;
  if (!id) return undefined;
  return { id, label: pipeline.ex.labels[id] ?? /** @type {{ title: string }} */ (pipeline.asides.get(id)).title };
}

/**
 * The explainer's own script: its demos, then the call that draws them. Empty without demos.
 * @param {Defined} ex
 */
function demos(ex) {
  return ex.demos ? `${fs.readFileSync(ex.demos, 'utf8')}\n${MOUNT}` : '';
}

/**
 * ds.css, then the demos' own sheet: a demo styles its own elements over the system's defaults.
 * @param {Defined} ex
 * @param {string} css the built ds.css
 */
function styles(ex, css) {
  return ex.demoStyles ? `${css}\n${fs.readFileSync(ex.demoStyles, 'utf8')}` : css;
}

/**
 * The page's one module. With demos, `ds.js` is imported from a data URL so its names and the
 * demos' never share a scope; without, it is the module.
 * @param {string} own
 * @param {string} js the built ds.js
 */
export function pageScript(own, js) {
  if (!own) return js;
  const ds = `data:text/javascript;base64,${Buffer.from(js).toString('base64')}`;
  return `import { mountDemos } from '${ds}';\n${own}`;
}

/** @type {import('../index.js').Template<unknown>} */
export default {
  component: /** @type {import('svelte').Component<Record<string, unknown>>} */ (/** @type {unknown} */ (Reading)),
  title: (doc) => parse(doc).ex.title,
  defaults: (doc) => {
    const { ex } = parse(doc);
    return { theme: ex.theme, lang: ex.words.lang, inlineFonts: ex.typeface ?? false, favicon: NO_ICON };
  },
  props: (doc) => {
    const { ex, pages, glossary } = parse(doc);
    return {
      title: ex.title,
      pages,
      words: ex.words,
      measure: ex.measure,
      glossary,
      search: searchOf(ex),
      data: jsonScript(ex.data),
    };
  },
  script: (doc) => demos(parse(doc).ex),
  css: (doc, css) => styles(parse(doc).ex, css),
  parts: (doc, built) => {
    const { ex, pages, glossary } = parse(doc);
    const hidden = hiddenAtFirst(pages);
    /** @type {import('../../types.js').ReadingParts} */
    const parts = {
      title: ex.title,
      lede: ex.lede,
      shell: { ...ex.shell },
      // Every section but the first starts hidden, as on the standalone page; the host's tabs
      // open the one the hash names.
      pages: pages.map((page) => ({
        id: page.id,
        label: page.label,
        ...(page.under ? { under: page.under } : {}),
        html: render(ReadingSection, { props: { page, top: 'h2', measure: ex.measure, hidden: hidden.get(page.id) } }).body,
      })),
      search: searchOf(ex),
      css: styles(ex, built.css),
      js: demos(ex),
      data: ex.data,
    };
    // Only an explainer with a second level or a glossary says so: the keys stay explainer-kit's.
    if (pages.some((p) => p.under)) parts.shell.overview ??= ex.words.overview;
    if (glossary) parts.glossary = glossary;
    return parts;
  },
};
