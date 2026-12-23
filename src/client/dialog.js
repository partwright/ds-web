// What the shared `[data-ds-dialog]` does: an opener (`[data-ds-open]`, a FileChip or a code
// link) shows the matching `template[data-ds-entry]` in it, a code link's line centred and
// marked; a `ds-open` event with `{ key }` does the same from a script, and every opening tells
// the document with `ds-dialog-open`; an entry marked `data-ds-open-now` opens with the page.
// Opening adds a history entry and closing takes it back, so a phone's Back closes the dialog
// instead of leaving the page. Blocks only, like hint.js.
{
  const dialog = /** @type {HTMLDialogElement | null} */ (document.querySelector('dialog[data-ds-dialog]'));
  if (dialog) {
    const title = /** @type {HTMLElement} */ (dialog.querySelector('[data-ds-dialog-title]'));
    const body = /** @type {HTMLElement} */ (dialog.querySelector('[data-ds-dialog-body]'));
    // Whether the history entry on top is the open dialog's.
    let held = false;
    /** @type {(() => void) | null} what to do once that entry is gone */
    let then = null;
    // The bar's one button is the close Tag.
    dialog.querySelector('button')?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      // A press on the backdrop lands on the dialog itself.
      if (event.target === dialog) dialog.close();
      // A link to a place on the page goes there once the dialog's history entry is gone, or
      // closing would walk back over the new hash.
      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!link) return;
      event.preventDefault();
      const hash = link.getAttribute('href') ?? '';
      then = () => {
        location.hash = hash;
      };
      dialog.close();
    });
    // Closed by its button, Esc or the backdrop: step back over the entry it added.
    dialog.addEventListener('close', () => {
      if (held) history.back();
      else then?.();
      if (!held) then = null;
    });
    window.addEventListener('popstate', () => {
      if (!held) return;
      held = false;
      // Back was pressed with the dialog open.
      if (dialog.open) dialog.close();
      then?.();
      then = null;
    });

    /**
     * @param {string} key
     * @param {number} line 0 when the opener names no line
     */
    const open = (key, line) => {
      const entry = document.querySelector(`template[data-ds-entry="${CSS.escape(key)}"]`);
      if (!(entry instanceof HTMLTemplateElement)) throw new Error(`no dialog entry ${key}`);
      const name = entry.dataset.dsTitle ?? key;
      title.textContent = line ? `${name}:${line}` : name;
      body.replaceChildren(entry.content.cloneNode(true));
      dialog.toggleAttribute('data-ds-page', entry.hasAttribute('data-ds-page'));
      dialog.toggleAttribute('data-ds-narrow', entry.hasAttribute('data-ds-narrow'));
      // An opener inside an open entry replaces it under the same history entry.
      if (!dialog.open) dialog.showModal();
      if (!held) {
        history.pushState(history.state, '');
        held = true;
      }
      const target = line ? body.querySelector(`[data-n="${line}"]`) : null;
      if (target) {
        target.classList.add('is-target');
        target.scrollIntoView({ block: 'center' });
      } else body.scrollTop = 0;
      document.dispatchEvent(new CustomEvent('ds-dialog-open', { detail: { key, body } }));
    };

    /** @param {Event} event */
    const activate = (event) => {
      const opener = event.target instanceof Element ? event.target.closest('[data-ds-open]') : null;
      if (!(opener instanceof HTMLElement)) return;
      event.preventDefault();
      open(opener.dataset.dsOpen ?? '', Number(opener.dataset.dsLine ?? 0));
    };

    document.addEventListener('click', activate);
    document.addEventListener('ds-open', (event) => open(/** @type {CustomEvent} */ (event).detail.key, 0));
    // An entry the address names opens with the page.
    const now = document.querySelector('template[data-ds-entry][data-ds-open-now]');
    if (now instanceof HTMLTemplateElement) open(now.dataset.dsEntry ?? '', 0);
    // Openers are role=button anchors without an href, so Enter and Space are ours to handle.
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') activate(event);
    });
  }
}
