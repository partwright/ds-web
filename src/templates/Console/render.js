// A console: one dense page of live readouts, a settings form and folds, for a service its owner
// operates. The caller's server renders it per request; forms post back to that server.
import { TONES as STATES } from '../../components/core/Tag/Tag.svelte';
import { KINDS } from '../../components/console/Knob/Knob.svelte';
import { TONES } from '../../components/console/Readout/Readout.svelte';
import { MONO } from '../../fonts/index.js';
import { STORY_SCHEMES } from '../Story/render.js';
import Console from './Console.svelte';

/** @typedef {import('../../types.js').ConsoleDocument} ConsoleDocument */

/** What a fold may hold. */
export const BLOCKS = Object.freeze(['table', 'spec', 'form', 'text', 'code', 'fold']);

/**
 * @param {unknown} tone
 * @param {string} where
 * @param {string[]} problems
 * @param {readonly string[]} [tones]
 */
function checkTone(tone, where, problems, tones = TONES) {
  if (tone !== undefined && !tones.includes(/** @type {string} */ (tone))) problems.push(`${where}: one of ${tones.join(', ')}`);
}

/**
 * @param {Partial<import('../../types.js').ConsoleForm> | undefined} form
 * @param {string} where
 * @param {string[]} problems
 */
function checkForm(form, where, problems) {
  if (!form || typeof form.action !== 'string') return void problems.push(`${where}.action: required`);
  if (typeof form.submit !== 'string') problems.push(`${where}.submit: the button's word`);
  (form.groups ?? []).forEach((group, g) => {
    (group.knobs ?? []).forEach((knob, k) => {
      const at = `${where}.groups[${g + 1}].knobs[${k + 1}]`;
      if (typeof knob.name !== 'string' || !knob.name) problems.push(`${at}.name: required`);
      if (!KINDS.includes(knob.kind)) problems.push(`${at}.kind: one of ${KINDS.join(', ')}`);
    });
  });
}

/**
 * One deck: the page without tabs, or a tab.
 * @param {Partial<import('../../types.js').ConsolePart>} part
 * @param {string} at what a problem's place starts with
 * @param {string[]} problems
 */
function checkPart(part, at, problems) {
  (part.readouts ?? []).forEach((readout, i) => {
    if (typeof readout?.title !== 'string') problems.push(`${at}readouts[${i + 1}].title: required`);
    checkTone(readout?.state?.tone, `${at}readouts[${i + 1}].state.tone`, problems, STATES);
    (readout?.tags ?? []).forEach((tag, t) => {
      if (tag.action !== undefined && typeof tag.action !== 'string') problems.push(`${at}readouts[${i + 1}].tags[${t + 1}].action: a path`);
    });
    (readout?.lists ?? []).forEach((list, l) => {
      (list?.items ?? []).forEach((item, n) => {
        const spot = `${at}readouts[${i + 1}].lists[${l + 1}].items[${n + 1}]`;
        if (typeof item?.text !== 'string') problems.push(`${spot}.text: required`);
        checkTone(item?.tone, `${spot}.tone`, problems);
        if (item?.choice && (typeof item.choice.action !== 'string' || typeof item.choice.name !== 'string')) problems.push(`${spot}.choice: an action and a name`);
        if (item?.toggle && typeof item.toggle.action !== 'string') problems.push(`${spot}.toggle.action: required`);
      });
      if (!list?.pager) return;
      const spot = `${at}readouts[${i + 1}].lists[${l + 1}].pager`;
      if (typeof list.pager.label !== 'string') problems.push(`${spot}.label: required`);
      if (!Array.isArray(list.pager.links)) problems.push(`${spot}.links: a list`);
      else list.pager.links.forEach((link, n) => typeof link?.text !== 'string' && problems.push(`${spot}.links[${n + 1}].text: required`));
    });
    if (readout?.prompt && (typeof readout.prompt.action !== 'string' || typeof readout.prompt.name !== 'string')) {
      problems.push(`${at}readouts[${i + 1}].prompt: an action and a name`);
    }
    (readout?.actions ?? []).forEach((act, a) => {
      const spot = `${at}readouts[${i + 1}].actions[${a + 1}]`;
      if (typeof act?.action !== 'string' || !act.action) problems.push(`${spot}.action: required`);
      if (typeof act?.label !== 'string') problems.push(`${spot}.label: the button's word`);
      checkTone(act?.tone, `${spot}.tone`, problems);
    });
  });
  if (part.knobs) checkForm(part.knobs, `${at}knobs`, problems);
  (part.folds ?? []).forEach((fold, i) => {
    if (typeof fold?.id !== 'string' || !fold.id) problems.push(`${at}folds[${i + 1}].id: required`);
    checkBlocks(fold?.blocks, `${at}folds[${i + 1}].blocks`, problems);
  });
}

/**
 * A fold's or a dialog's blocks, a subfold's in turn.
 * @param {Partial<import('../../types.js').ConsoleBlock>[] | undefined} list
 * @param {string} at
 * @param {string[]} problems
 */
function checkBlocks(list, at, problems) {
  (list ?? []).forEach((block, b) => {
    const spot = `${at}[${b + 1}]`;
    if (!BLOCKS.includes(/** @type {string} */ (block?.kind))) problems.push(`${spot}.kind: one of ${BLOCKS.join(', ')}`);
    else if (block.kind === 'form') checkForm(block.form, `${spot}.form`, problems);
    else if (block.kind === 'fold') {
      if (typeof block.title !== 'string') problems.push(`${spot}.title: required`);
      if (block.raw !== undefined && typeof block.raw !== 'string') problems.push(`${spot}.raw: text`);
      checkBlocks(block.blocks, `${spot}.blocks`, problems);
    }
  });
}

/**
 * A strip's tabs; one level may hold another, no deeper.
 * @param {Partial<import('../../types.js').ConsoleTab>[]} tabs
 * @param {string} at
 * @param {string[]} problems
 */
function checkTabs(tabs, at, problems) {
  tabs.forEach((tab, i) => {
    const spot = `${at}[${i + 1}]`;
    if (typeof tab?.id !== 'string' || !tab.id) problems.push(`${spot}.id: required`);
    if (typeof tab?.label !== 'string') problems.push(`${spot}.label: the tab's word`);
    checkPart(tab ?? {}, `${spot}.`, problems);
    if (!tab?.tabs) return;
    if (at !== 'tabs') problems.push(`${spot}.tabs: two levels at most`);
    else if (tab.knobs || tab.folds) problems.push(`${spot}.tabs: knobs and folds go inside an inner tab`);
    else checkTabs(tab.tabs, `${spot}.tabs`, problems);
  });
}

/**
 * @param {unknown} doc
 * @returns {ConsoleDocument}
 */
function asConsole(doc) {
  const d = /** @type {Partial<ConsoleDocument>} */ (doc ?? {});
  /** @type {string[]} */
  const problems = [];
  if (typeof d.title !== 'string') problems.push('title: required');
  if (d.tabs) {
    if (d.readouts || d.knobs || d.folds) problems.push('tabs: readouts, knobs and folds go inside a tab');
    checkTabs(d.tabs, 'tabs', problems);
  } else {
    if (!Array.isArray(d.readouts)) problems.push('readouts: a list');
    checkPart(d, '', problems);
  }
  checkTone(d.notice?.tone, 'notice.tone', problems, STATES);
  /** @type {Set<string>} */
  const keys = new Set();
  (d.dialogs ?? []).forEach((entry, i) => {
    if (typeof entry?.key !== 'string' || !entry.key) problems.push(`dialogs[${i + 1}].key: required`);
    else if (keys.has(entry.key)) problems.push(`dialogs[${i + 1}].key: ${entry.key} twice`);
    else keys.add(entry.key);
    checkBlocks(entry?.blocks, `dialogs[${i + 1}].blocks`, problems);
  });
  if ((d.dialogs ?? []).filter((entry) => entry?.open).length > 1) problems.push('dialogs: one opens with the page');
  if (problems.length) throw new Error(`console template:\n  ${problems.join('\n  ')}`);
  return /** @type {ConsoleDocument} */ (d);
}

/** @type {import('../index.js').Template<unknown>} */
export default {
  component: /** @type {import('svelte').Component<Record<string, unknown>>} */ (/** @type {unknown} */ (Console)),
  title: (doc) => asConsole(doc).title,
  // One embedded face, so a phone without a monospace of its own draws the same columns.
  defaults: (doc) => ({ lang: asConsole(doc).lang, inlineFonts: MONO }),
  props: (doc) => {
    const page = asConsole(doc);
    return { ...page, schemes: page.schemes ?? [...STORY_SCHEMES] };
  },
};
