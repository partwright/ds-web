// What a `[data-ds-tabs]` strip does: one panel on the sheet at a time, the panel being the
// element whose id is the tab's. The open tab is in the hash, written with replaceState, so a
// reload or a shared link opens on it and Back leaves the page rather than walking the tabs.
// A link inside a panel to another tab's id (`#memory`) arrives as a hash change and opens it;
// a link to an element inside a panel opens that panel and scrolls the element into view.
// A `[data-ds-tab-group]` is a panel holding a second strip and its panels: a first-level tab named
// after a page in it opens the whole group, and the second strip follows to that page.
import { cursorKeys } from './keys.js';

{
  const strips = [...document.querySelectorAll('[data-ds-tabs]')];
  // A place captions the strip after it, so two strips on one page keep their own.
  const owner = (/** @type {Element} */ place) =>
    strips.find((strip) => place.compareDocumentPosition(strip) & Node.DOCUMENT_POSITION_FOLLOWING);

  strips.forEach((strip, n) => {
    const tabs = /** @type {HTMLAnchorElement[]} */ ([...strip.querySelectorAll('a[data-ds-tab]')]);
    const ids = tabs.map((tab) => tab.dataset.dsTab ?? '');
    // A strip outside a group opens the group around the element its tab names.
    const panels = ids.map((id) => {
      const named = document.getElementById(id);
      const group = named?.closest('[data-ds-tab-group]');
      return group instanceof HTMLElement && !group.contains(strip) ? group : named;
    });
    const server = Math.max(
      0,
      tabs.findIndex((tab) => tab.getAttribute('aria-current') === 'page'),
    );
    const places = [...document.querySelectorAll('[data-ds-tabs-place]')].filter((p) => owner(p) === strip);
    let open = -1;

    /** @returns {{ index: number, target: HTMLElement | null } | null} what the hash names here */
    const named = () => {
      const id = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
      if (!id) return null;
      const index = ids.indexOf(id);
      if (index >= 0) return { index, target: null };
      const target = document.getElementById(id);
      const holder = target ? panels.findIndex((panel) => panel?.contains(target)) : -1;
      return holder >= 0 ? { index: holder, target } : null;
    };

    /**
     * @param {number} i
     * @param {{ moved?: boolean, target?: HTMLElement | null, write?: boolean, tell?: boolean }} how
     */
    const show = (i, { moved = false, target = null, write = true, tell = true } = {}) => {
      const want = `#/${ids[i]}`;
      if (write && !target && location.hash !== want) history.replaceState(null, '', want);
      if (i !== open) {
        open = i;
        tabs.forEach((tab, k) => {
          if (k === i) tab.setAttribute('aria-current', 'page');
          else tab.removeAttribute('aria-current');
        });
        panels.forEach((panel, k) => {
          if (panel) panel.hidden = k !== i;
        });
        for (const place of places) place.textContent = tabs[i].dataset.dsPlace ?? '';
        if (tell) strip.dispatchEvent(new CustomEvent('ds-tab', { bubbles: true, detail: { id: ids[i] } }));
      }
      if (target) target.scrollIntoView();
      else if (moved) {
        // A new section starts at its top, whether the sheet scrolls inside or the page does.
        for (let el = panels[i]?.parentElement; el; el = el.parentElement) el.scrollTop = 0;
        if (strip.getBoundingClientRect().top < 0) strip.scrollIntoView();
      }
    };

    tabs.forEach((tab, i) =>
      tab.addEventListener('click', (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        show(i, { moved: true });
      }),
    );
    // Another strip opened a tab this one has too: the first level arriving at a group's own page.
    document.addEventListener('ds-tab', (event) => {
      const i = event.target === strip ? -1 : ids.indexOf(/** @type {CustomEvent} */ (event).detail.id);
      if (i >= 0) show(i, { write: false });
    });
    window.addEventListener('hashchange', () => {
      const at = named();
      if (at) show(at.index, { moved: true, target: at.target });
    });
    // One strip owns the keys, the first; focus follows only if the strip had it.
    if (n === 0) {
      document.addEventListener(
        'keydown',
        cursorKeys({
          across: (step) => {
            show((open + step + tabs.length) % tabs.length, { moved: true });
            if (strip.contains(document.activeElement)) tabs[open].focus();
          },
        }),
      );
    }

    // A hash naming nothing here belongs to someone else on the page; leave it be, and tell no
    // other strip: a second level settling on its first tab is not the reader opening it.
    const at = named();
    show(at ? at.index : server, { target: at?.target, write: !location.hash || at !== null, tell: at !== null });
  });
}
