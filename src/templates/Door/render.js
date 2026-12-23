// What a domain shows the web: one word and its label on the band, nothing of the real site.
import Door from './Door.svelte';

/**
 * @param {unknown} doc
 * @returns {import('../../types.js').DoorDocument}
 */
function asDoor(doc) {
  const d = /** @type {{ word?: unknown, label?: unknown }} */ (doc ?? {});
  if (typeof d.word !== 'string' || typeof d.label !== 'string') {
    throw new Error('door template: the document needs a `word` and a `label`');
  }
  return { word: d.word, label: d.label };
}

/** @type {import('../index.js').Template<unknown>} */
export default {
  component: /** @type {import('svelte').Component<Record<string, unknown>>} */ (/** @type {unknown} */ (Door)),
  title: (doc) => asDoor(doc).label,
  props: (doc) => asDoor(doc),
};
