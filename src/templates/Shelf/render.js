// cancel-capture's shelf: every comic's cover, a cover per mood when it has two, linking its page.
import { STORY_SCHEMES } from '../Story/render.js';
import Shelf from './Shelf.svelte';

/**
 * @param {unknown} doc
 * @returns {import('../../types.js').ShelfDocument}
 */
function asShelf(doc) {
  const d = /** @type {Partial<import('../../types.js').ShelfDocument>} */ (doc ?? {});
  const problems = [];
  if (typeof d.title !== 'string') problems.push('title: required');
  if (!Array.isArray(d.entries)) problems.push('entries: a list');
  else {
    d.entries.forEach((e, i) => {
      if (!e || typeof e.id !== 'string' || !e.id) problems.push(`entries[${i + 1}].id: required`);
      if (!e || typeof e.light !== 'string') problems.push(`entries[${i + 1}].light: the cover's URL`);
    });
  }
  if (problems.length) throw new Error(`shelf template:\n  ${problems.join('\n  ')}`);
  return /** @type {import('../../types.js').ShelfDocument} */ (d);
}

/** @type {import('../index.js').Template<unknown>} */
export default {
  component: /** @type {import('svelte').Component<Record<string, unknown>>} */ (/** @type {unknown} */ (Shelf)),
  title: (doc) => asShelf(doc).title,
  props: (doc) => {
    const shelf = asShelf(doc);
    return { ...shelf, schemes: shelf.schemes ?? [...STORY_SCHEMES] };
  },
};
