// What a `[data-ds-submit]` control does: setting it posts its form, so a choice in a row acts
// without a button beside it. The empty option is the control's label and posts nothing.
// Every form a page posts is `aria-busy` until the answer replaces the page, and so is the button
// that posted it; a page restored from the back-forward cache drops both marks.
document.addEventListener('change', (event) => {
  const control = event.target;
  if (!(control instanceof HTMLSelectElement) || !control.matches('[data-ds-submit]') || !control.value) return;
  control.form?.requestSubmit();
});

document.addEventListener('submit', (event) => {
  if (event.defaultPrevented || !(event.target instanceof HTMLFormElement)) return;
  event.target.setAttribute('aria-busy', 'true');
  event.submitter?.setAttribute('aria-busy', 'true');
});

window.addEventListener('pageshow', () => {
  for (const marked of document.querySelectorAll('form[aria-busy], form [aria-busy]')) marked.removeAttribute('aria-busy');
});
