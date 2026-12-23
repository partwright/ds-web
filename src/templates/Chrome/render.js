// The site's shell around a fragment another template rendered, as homepage's model, story and
// explainer pages wear it: `render('chrome', { fragment, title, ... })`.
import Chrome from './Chrome.svelte';

/** @typedef {import('../../types.js').ChromeDocument} ChromeDocument */

/**
 * @param {unknown} doc
 * @returns {ChromeDocument}
 */
export function asChrome(doc) {
  if (!doc || typeof doc !== 'object' || typeof (/** @type {{ title?: unknown }} */ (doc).title) !== 'string') {
    throw new Error('chrome template: the document needs a `title`');
  }
  return /** @type {ChromeDocument} */ (doc);
}

/** @type {import('../index.js').Template<unknown>} */
export default {
  component: /** @type {import('svelte').Component<Record<string, unknown>>} */ (/** @type {unknown} */ (Chrome)),
  title: (doc) => asChrome(doc).title,
  defaults: (doc) => ({ lang: asChrome(doc).lang }),
  props: (doc) => ({ ...asChrome(doc) }),
};
