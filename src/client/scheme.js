// The colour scheme, decided in one place. The theme paints from data-ds-scheme on the root:
// absent or empty, the machine's preference decides; a scheme's name forces that one. This keeps
// that attribute in step with one stored choice and binds every `[data-ds-scheme-switch]`
// select. The offered list is the select's options, written from the document; the first is what
// a reader who never chose gets. Blocks only, so a page can also inline this in its head before
// the first paint: there no select exists yet, and a stored choice is applied as it stands.
{
  const KEY = 'ds-scheme';
  const AUTO = 'auto';
  const root = document.documentElement;
  const selects = /** @type {HTMLSelectElement[]} */ ([...document.querySelectorAll('select[data-ds-scheme-switch]')]);
  const offered = selects.length ? [...selects[0].options].map((option) => option.value) : null;

  // Storage can be missing or refused - a private window, a file opened from an attachment - and
  // the page renders either way: a failure reads as nothing stored.
  /** @returns {string | null} */
  const stored = () => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  };

  /** @param {string} scheme */
  const apply = (scheme) => {
    if (scheme === AUTO) delete root.dataset.dsScheme;
    else root.dataset.dsScheme = scheme;
  };

  const saved = stored();
  if (!offered) {
    if (saved) apply(saved);
  } else {
    // A stored scheme the list no longer offers reads as the first. Nothing stored and auto
    // first leaves the root as the server wrote it.
    const scheme = saved && offered.includes(saved) ? saved : offered[0];
    if (saved || scheme !== AUTO) apply(scheme);
    for (const select of selects) {
      select.value = scheme;
      select.closest('label')?.removeAttribute('hidden');
      select.addEventListener('change', () => {
        try {
          if (select.value === offered[0]) localStorage.removeItem(KEY);
          else localStorage.setItem(KEY, select.value);
        } catch {
          // Not stored: the choice still holds for this page.
        }
        for (const other of selects) other.value = select.value;
        apply(select.value);
      });
    }
  }
}
