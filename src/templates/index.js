// The templates `ds render` knows, by the name on the command line. A closed set: an unknown
// name is an error naming the choices.
import Reading from './Reading/render.js';
import ReadingParts from './ReadingParts/render.js';
import Story from './Story/render.js';
import Chrome from './Chrome/render.js';
import Index from './Index/render.js';
import Door from './Door/render.js';
import Shelf from './Shelf/render.js';
import Console from './Console/render.js';

/**
 * @template Doc
 * @typedef {object} Template
 * @property {import('svelte').Component<Record<string, unknown>>} component
 * @property {(doc: Doc) => string} title the document title the page shell uses
 * @property {(doc: Doc, options: import('../types.js').RenderOptions) => Record<string, unknown>} props
 * @property {(doc: Doc) => import('../types.js').RenderOptions} [defaults] options the document
 *   sets, under the caller's
 * @property {(doc: Doc) => string} [script] the page's own module, run after ds.js with
 *   `mountDemos` in scope
 * @property {(doc: Doc, css: string) => string} [css] the components' sheet from the built ds.css,
 *   for a document that adds its own after it
 * @property {(doc: Doc, built: { css: string, js: string }) => unknown} [parts] what `--parts`
 *   writes as JSON
 */

/** @type {Record<string, Template<unknown>>} */
export const TEMPLATES = Object.freeze({
  reading: Reading,
  'reading-parts': ReadingParts,
  story: Story,
  chrome: Chrome,
  index: Index,
  door: Door,
  shelf: Shelf,
  console: Console,
});
