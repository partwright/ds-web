// An explainer definition with every default filled in and every path absolute: what the
// pipeline and the Reading template read. The defaults are explainer-kit's.
import { toPath } from '../highlight/code.js';
import { INTER } from '../fonts/index.js';
import { ContentError } from './errors.js';

/** @typedef {import('../types.js').Explainer} Explainer */
/** @typedef {Required<import('../types.js').Words>} AllWords */

/** @type {AllWords} */
export const WORDS = Object.freeze({
  lang: 'en',
  contents: 'Contents',
  more: 'More: {title} →',
  term: 'What it means: {term}',
  note: 'A note on {site}',
  close: 'Close',
  live: 'Live example',
  overview: 'Overview',
  aside: 'tl;dr',
  expand: 'Tell me more',
  minutes: '{n} min read',
  scheme: 'Theme',
  schemeAuto: 'Auto',
  schemeLight: 'Light',
  schemeDark: 'Dark',
  search: 'Search',
  searchHint: 'A word or a phrase',
  searchNone: 'Nothing found',
  searchMore: '{n} more',
});

export const TABLES = Object.freeze(['last', 'all']);
export const MEASURES = Object.freeze(['wide', 'theme']);

/**
 * @typedef {object} Defined
 * @property {string} title
 * @property {string} content
 * @property {string[]} pages
 * @property {string} overview
 * @property {Record<string, string>} labels
 * @property {Record<string, string[]>} under
 * @property {string[]} asides
 * @property {string | null} glossary
 * @property {AllWords} words
 * @property {string | null} demos
 * @property {Record<string, unknown>} data
 * @property {Record<string, import('../types.js').Marker>} markers
 * @property {Record<string, string>} terms
 * @property {Record<string, string>} files
 * @property {Record<string, string>} trees
 * @property {Record<string, { file: string, caption: string }>} diagrams
 * @property {import('../highlight/code.js').CodeIndex[]} code
 * @property {Set<string> | null} external
 * @property {string[]} publicCheckouts
 * @property {string[]} frameStyles
 * @property {string | null} demoStyles
 * @property {string} theme
 * @property {import('../fonts/index.js').Typeface | null} typeface
 * @property {'last' | 'all'} tables
 * @property {'wide' | 'theme'} measure
 * @property {number} diagramMinScale
 * @property {number} previewCellChars
 * @property {number} wordsPerMinute
 * @property {string} lede
 * @property {Record<string, string>} shell
 * @property {number} searchHits
 * @property {boolean} overviewLede
 */

/**
 * @template T, U
 * @param {Record<string, T> | undefined} record
 * @param {(value: T) => U} map
 * @returns {Record<string, U>}
 */
const paths = (record, map) => Object.fromEntries(Object.entries(record ?? {}).map(([k, v]) => [k, map(v)]));

/**
 * @param {unknown} explainer a module's default export
 * @returns {Defined}
 */
export function define(explainer) {
  if (!explainer || typeof explainer !== 'object') throw new ContentError('an explainer is an object');
  const ex = /** @type {Explainer} */ (explainer);
  for (const key of /** @type {const} */ (['title', 'content', 'pages'])) {
    if (ex[key] === undefined) throw new ContentError(`the explainer has no \`${key}\``);
  }
  const tables = ex.tables ?? 'last';
  if (!TABLES.includes(tables)) throw new ContentError(`tables is one of ${TABLES.join(', ')}`);
  const measure = ex.measure ?? 'wide';
  if (!MEASURES.includes(measure)) throw new ContentError(`measure is one of ${MEASURES.join(', ')}`);
  return {
    title: ex.title,
    content: toPath(ex.content),
    pages: [...ex.pages],
    overview: ex.overview ?? 'overview',
    labels: ex.labels ?? {},
    under: ex.under ?? {},
    // The glossary is an aside whether listed or not.
    asides: [...new Set([...(ex.asides ?? []), ...(ex.glossary ? [ex.glossary] : [])])],
    glossary: ex.glossary ?? null,
    words: { ...WORDS, ...ex.words },
    demos: ex.demos ? toPath(ex.demos) : null,
    data: ex.data ?? {},
    markers: ex.markers ?? {},
    terms: ex.terms ?? {},
    files: paths(ex.files, toPath),
    trees: paths(ex.trees, toPath),
    diagrams: paths(ex.diagrams, (d) => ({ file: toPath(d.file), caption: d.caption ?? '' })),
    code: ex.code ?? [],
    external: ex.external ? new Set(ex.external) : null,
    publicCheckouts: (ex.publicCheckouts ?? []).map(toPath),
    frameStyles: (ex.frameStyles ?? []).map(toPath),
    demoStyles: ex.demoStyles ? toPath(ex.demoStyles) : null,
    theme: ex.theme ?? 'mono',
    typeface: ex.typeface === undefined ? INTER : ex.typeface,
    tables,
    measure,
    diagramMinScale: ex.diagramMinScale ?? 0.75,
    previewCellChars: ex.previewCellChars ?? 22,
    wordsPerMinute: ex.wordsPerMinute ?? 220,
    lede: ex.lede ?? '',
    shell: ex.shell ?? {},
    searchHits: ex.searchHits ?? 3,
    overviewLede: ex.overviewLede ?? false,
  };
}
