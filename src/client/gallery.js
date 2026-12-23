// What the page's `dialog[data-ds-gallery-view]` does: a picture's `[data-ds-gallery]` opener
// shows it large, and the bar steps through the openers of the same group only, in page order,
// wrapping at either end. The bar's parts are found by their `data-ds-gallery-<part>` attribute,
// never by position, so a template may reorder or drop them. The copy is made on opening and
// dropped on closing: a plan can be a megabyte of SVG, and the page should not carry it twice.
// Blocks only, like hint.js.
{
  const dialog = /** @type {HTMLDialogElement | null} */ (document.querySelector('dialog[data-ds-gallery-view]'));
  if (dialog) {
    const stage = /** @type {HTMLElement} */ (dialog.querySelector('[data-ds-gallery-stage]'));
    /** @param {string} name */
    const part = (name) => /** @type {HTMLElement | null} */ (dialog.querySelector(`[data-ds-gallery-${name}]`));
    const counter = part('counter');
    const caption = part('caption');
    const steppers = [part('prev'), part('next')];
    const of = dialog.dataset.dsGalleryOf ?? '{i} of {n}';
    /** @type {HTMLElement[]} */
    let group = [];
    let at = 0;

    /** @param {HTMLElement} opener */
    const copyOf = (opener) => {
      const img = opener.querySelector('img');
      if (opener.dataset.dsFull || img) {
        const big = document.createElement('img');
        big.src = opener.dataset.dsFull || img?.currentSrc || img?.src || '';
        big.alt = img?.alt ?? opener.querySelector('[role="img"]')?.getAttribute('aria-label') ?? '';
        return big;
      }
      // An inlined drawing keeps its classes, so the copy takes the tokens as the page does.
      return /** @type {Element} */ (opener.firstElementChild?.cloneNode(true) ?? document.createElement('div'));
    };

    /** @param {number} i wraps, so every picture is one step from another */
    const show = (i) => {
      at = (i + group.length) % group.length;
      const opener = group[at];
      stage.dataset.kind = opener.dataset.dsKind ?? '';
      stage.replaceChildren(copyOf(opener));
      if (counter) counter.textContent = of.replace('{i}', String(at + 1)).replace('{n}', String(group.length));
      if (caption) {
        const style = opener.dataset.dsCaptionStyle || 'label';
        const words = opener.closest('figure')?.querySelector('figcaption');
        caption.dataset.style = style;
        caption.hidden = style === 'none' || !words;
        caption.replaceChildren(...(words && !caption.hidden ? [...words.cloneNode(true).childNodes] : []));
      }
      for (const stepper of steppers) if (stepper) stepper.hidden = group.length < 2;
      if (!dialog.open) dialog.showModal();
    };

    /** @param {number} step */
    const step = (step) => show(at + step);
    part('prev')?.addEventListener('click', () => step(-1));
    part('next')?.addEventListener('click', () => step(1));
    part('close')?.addEventListener('click', () => dialog.close());
    // A press on the backdrop lands on the dialog itself.
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      stage.replaceChildren();
      group[at]?.focus();
    });
    // While it is open the keys are the viewer's: across steps, Escape closes it natively, and
    // keys.js leaves an open dialog alone, so nothing turns underneath.
    /** @type {Record<string, number>} */
    const ACROSS = { ArrowRight: 1, ArrowLeft: -1, KeyL: 1, KeyH: -1 };
    document.addEventListener('keydown', (event) => {
      const move = ACROSS[event.code];
      if (!dialog.open || !move || event.metaKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      step(move);
    });

    document.addEventListener('click', (event) => {
      const opener = event.target instanceof Element ? event.target.closest('[data-ds-gallery]') : null;
      if (!(opener instanceof HTMLElement) || dialog.contains(opener)) return;
      const name = opener.dataset.dsGallery;
      // A mood kept for the other scheme is on the page but not shown; its pictures are not here.
      group = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('[data-ds-gallery]')]).filter(
        (el) => el.dataset.dsGallery === name && el.getClientRects().length > 0,
      );
      show(Math.max(0, group.indexOf(opener)));
    });
  }
}
