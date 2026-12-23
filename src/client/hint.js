// What a Hint does. A mouse shows its card on hover; a click or tap on the mark closes the card
// when it is open, hover's included, and pins it when it is not. Esc or a click elsewhere closes
// it too. Blocks only, so a consumer can
// paste this into a module it shares with other scripts.
{
  // Between the mark and its card; a mouse leaving the mark closes the card, so they never touch.
  const GAP = 6;

  /** @type {{mark: HTMLElement, card: HTMLElement, pinned: boolean} | null} */
  let open = null;

  const close = () => {
    if (!open) return;
    open.card.hidePopover();
    open.mark.setAttribute('aria-expanded', 'false');
    open = null;
  };

  /**
   * Beside the mark, below it unless only above fits, inside the viewport. Page coordinates, so
   * the card scrolls with its mark.
   * @param {HTMLElement} mark
   * @param {HTMLElement} card
   */
  const place = (mark, card) => {
    const at = mark.getBoundingClientRect();
    const size = card.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    const above = at.top - size.height - GAP;
    const fitsBelow = at.bottom + GAP + size.height <= window.innerHeight;
    const left = Math.max(GAP, Math.min(at.left, width - size.width - GAP));
    card.style.left = `${left + window.scrollX}px`;
    card.style.top = `${(fitsBelow || above < 0 ? at.bottom + GAP : above) + window.scrollY}px`;
  };

  /**
   * @param {HTMLElement} mark
   * @param {boolean} pinned
   */
  const show = (mark, pinned) => {
    close();
    const card = document.getElementById(mark.dataset.dsHint ?? '');
    if (!card) return;
    card.showPopover();
    place(mark, card);
    mark.setAttribute('aria-expanded', 'true');
    open = { mark, card, pinned };
  };

  /**
   * @param {EventTarget | null} target
   * @returns {HTMLElement | null}
   */
  const markOf = (target) => (target instanceof Element ? target.closest('[data-ds-hint]') : null);

  document.addEventListener('click', (event) => {
    const mark = markOf(event.target);
    if (!mark) {
      if (!(event.target instanceof Node && open?.card.contains(event.target))) close();
    } else if (open?.mark === mark) close();
    else show(mark, true);
  });
  document.addEventListener('pointerover', (event) => {
    const mark = markOf(event.target);
    if (event.pointerType === 'mouse' && mark && open?.mark !== mark) show(mark, false);
  });
  document.addEventListener('pointerout', (event) => {
    const mark = markOf(event.target);
    if (mark && open?.mark === mark && !open.pinned && markOf(event.relatedTarget) !== mark) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });
  // Page coordinates go stale when text reflows.
  window.addEventListener('resize', close);
}
