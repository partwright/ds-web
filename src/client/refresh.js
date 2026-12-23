// What a `[data-ds-refresh]` region does: the page is fetched again every `data-ds-every`
// seconds and each region takes the markup of the one with its name. The server renders, so a
// live page needs no endpoint of its own and no markup written here. A region holding the focus
// is left alone, every region is `aria-busy` while a slow fetch runs, and one the fetch could not
// reach is marked `data-ds-stale`.
{
  // A reread faster than this shows nothing: a bar blinking every few seconds would be noise.
  const BUSY_AFTER_MS = 400;

  /** @returns {HTMLElement[]} */
  const regions = () => [...document.querySelectorAll('[data-ds-refresh]')].map((el) => /** @type {HTMLElement} */ (el));

  /** @param {boolean} stale */
  const mark = (stale) => {
    for (const region of regions()) region.toggleAttribute('data-ds-stale', stale);
  };

  /** @param {boolean} busy */
  const busy = (busy) => {
    for (const region of regions()) {
      if (busy) region.setAttribute('aria-busy', 'true');
      else region.removeAttribute('aria-busy');
    }
  };

  const pull = async () => {
    if (document.hidden) return;
    let page;
    const slow = setTimeout(busy, BUSY_AFTER_MS, true);
    try {
      const response = await fetch(location.pathname + location.search, { headers: { accept: 'text/html' } });
      if (!response.ok) throw new Error(String(response.status));
      page = new DOMParser().parseFromString(await response.text(), 'text/html');
    } catch {
      mark(true);
      return;
    } finally {
      clearTimeout(slow);
      busy(false);
    }
    mark(false);
    for (const region of regions()) {
      const next = page.querySelector(`[data-ds-refresh="${CSS.escape(region.dataset.dsRefresh ?? '')}"]`);
      if (!next || region.contains(document.activeElement)) continue;
      if (region.innerHTML !== next.innerHTML) region.innerHTML = next.innerHTML;
    }
  };

  const every = regions()
    .map((region) => Number(region.dataset.dsEvery))
    .filter((seconds) => seconds > 0);
  if (every.length) setInterval(pull, Math.min(...every) * 1000);
}
