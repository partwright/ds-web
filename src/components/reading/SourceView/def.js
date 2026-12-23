// The markup of a code link: a name in highlighted code that opens its definition in the shared
// dialog. SourceView owns its look; the code-link pipeline writes it through this, so no caller
// spells the class.
import { escape } from '../../../highlight/highlight.js';

/**
 * @param {string} text the name as it reads in the code
 * @param {string} entry the dialog entry holding the defining file
 * @param {number} line the definition's line in that file
 * @returns {string} inline HTML
 */
export function defLink(text, entry, line) {
  return (
    `<a class="ds-def" role="button" tabindex="0" data-ds-open="${escape(entry)}" ` +
    `data-ds-line="${line}">${escape(text)}</a>`
  );
}
