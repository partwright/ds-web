// What a fold's `[data-ds-fold-raw]` button does: shows the record the fold was drawn from in
// place of its body, and back. It sits in the summary, so the press would also toggle the fold:
// that is cancelled, and a shut fold opens to show the record.
document.addEventListener('click', (event) => {
  const button = event.target instanceof Element ? event.target.closest('[data-ds-fold-raw]') : null;
  if (!(button instanceof HTMLElement)) return;
  const fold = button.closest('details');
  if (!fold) return;
  event.preventDefault();
  const raw = !(button.getAttribute('aria-pressed') === 'true') || !fold.open;
  button.setAttribute('aria-pressed', String(raw));
  for (const part of fold.children) {
    if (part.classList.contains('ds-fold__body')) part.toggleAttribute('hidden', raw);
    if (part.classList.contains('ds-fold__raw')) part.toggleAttribute('hidden', !raw);
  }
  fold.open = true;
});
