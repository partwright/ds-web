// hang's render(doc, asset, svg, highlight, preview, source, sample, head) as a template:
// `render('story', doc, { asset, svg, sample, head, moods, gallery, fragment })`. A fragment is
// the one <article> (its viewer inside it); a full page is the article on a bare sheet under a
// scheme switch, or in the site's Chrome when `chrome` is given.
import { anchor } from '../../story/layout.js';
import { validate } from '../../story/model.js';
import { story } from './build.js';
import Story from './Story.svelte';

/** @typedef {import('../../types.js').StoryOptions} StoryOptions */
/** @typedef {import('../../types.js').StoryDocument} StoryDocument */

// What a page offers a reader who never chose: the machine's scheme, then the two sides.
export const STORY_SCHEMES = Object.freeze(['auto', 'light', 'dark']);

/**
 * A document as `validate` returns it, or the raw table to validate.
 * @param {unknown} doc
 * @returns {StoryDocument}
 */
function valid(doc) {
  const pages = /** @type {{ pages?: unknown }} */ (doc ?? {}).pages;
  return Array.isArray(pages) ? /** @type {StoryDocument} */ (doc) : validate(doc);
}

/**
 * Two moods on one page would share their pages' anchors, and with them the ids an inset opens.
 * @param {StoryDocument} doc
 * @param {string} scheme
 * @returns {StoryDocument}
 */
function prefixed(doc, scheme) {
  return { ...doc, pages: doc.pages.map((page, i) => ({ ...page, id: `${scheme}-${anchor(page, i + 1)}` })) };
}

/**
 * Each document with the options that read its files: a mood's own, else the call's.
 * @param {unknown} doc
 * @param {StoryOptions} options
 * @returns {Array<{ scheme?: 'light' | 'dark', doc: StoryDocument, options: StoryOptions }>}
 */
function documents(doc, options) {
  if (options.moods?.length) {
    return options.moods.map(({ scheme, doc: raw, ...files }) => ({
      scheme,
      doc: prefixed(valid(raw), scheme),
      options: { ...options, ...files },
    }));
  }
  return [{ doc: valid(doc), options }];
}

/** @type {import('../index.js').Template<unknown>} */
export default {
  component: /** @type {import('svelte').Component<Record<string, unknown>>} */ (/** @type {unknown} */ (Story)),
  // With moods, `doc` is the first mood's: the tab carries its title.
  title: (doc) => valid(doc).title,
  props: (doc, options) => {
    const opts = /** @type {StoryOptions} */ (options);
    const frame = options.fragment ? 'fragment' : opts.chrome ? 'chrome' : 'page';
    const head = opts.storyHead ?? frame !== 'chrome';
    let viewer = false;
    /** @type {import('../../types.js').StoryFact[]} */
    let facts = [];
    const docs = documents(doc, opts);
    const stories = docs.map(({ scheme, doc: checked, options: own }, i) => {
      const told = story(checked, own);
      viewer ||= told.viewer;
      if (i === 0) facts = told.head.facts;
      return { scheme, head: head ? told.head : null, pages: told.pages };
    });
    const { parts, words } = opts.gallery ?? {};
    return {
      stories,
      frame,
      viewer: viewer ? { parts, words } : null,
      schemes: opts.schemes ?? [...STORY_SCHEMES],
      title: docs[0].doc.title,
      // Without StoryHead the frame titles the story, so its facts move up beside the title.
      chrome: opts.chrome && { schemes: opts.schemes ?? [...STORY_SCHEMES], ...(head ? {} : { facts }), ...opts.chrome },
    };
  },
};
