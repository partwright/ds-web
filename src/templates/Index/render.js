// Homepage's index as a document: site.toml's groups with the models and stories the caller
// merged into their items, and the copy that was site.js.
import Index from './Index.svelte';

/** @typedef {import('../../types.js').IndexDocument} IndexDocument */

// English until a document says otherwise; `{n}` is the count.
export const INDEX_WORDS = Object.freeze({
  sections: '{n} sections',
  works: '{n} works',
  tabs: 'Sections',
  archived: 'archived',
});

/**
 * @param {unknown} doc
 * @returns {IndexDocument}
 */
function asIndex(doc) {
  const d = /** @type {Partial<IndexDocument>} */ (doc ?? {});
  const problems = [];
  if (typeof d.wordmark !== 'string') problems.push('wordmark: required');
  if (typeof d.standfirst !== 'string') problems.push('standfirst: required');
  if (!Array.isArray(d.schemes) || !d.schemes.length) problems.push('schemes: a list, the first the default');
  if (!Array.isArray(d.groups) || !d.groups.length) problems.push('groups: at least one');
  else {
    d.groups.forEach((g, i) => {
      if (!g || typeof g.name !== 'string') problems.push(`groups[${i + 1}].name: required`);
      if (!g || !Array.isArray(g.items)) problems.push(`groups[${i + 1}].items: a list`);
    });
  }
  if (problems.length) throw new Error(`index template:\n  ${problems.join('\n  ')}`);
  return /** @type {IndexDocument} */ (d);
}

/**
 * @param {string} template
 * @param {number} n
 */
const count = (template, n) => template.replace('{n}', String(n));

/** @type {import('../index.js').Template<unknown>} */
export default {
  component: /** @type {import('svelte').Component<Record<string, unknown>>} */ (/** @type {unknown} */ (Index)),
  title: (doc) => asIndex(doc).wordmark,
  props: (doc) => {
    const index = asIndex(doc);
    const words = { ...INDEX_WORDS, ...index.words };
    const works = index.groups.reduce((n, g) => n + g.items.length, 0);
    return {
      ...index,
      counts: [count(words.sections, index.groups.length), count(words.works, works)],
      tabsLabel: words.tabs,
      archived: words.archived,
    };
  },
};
