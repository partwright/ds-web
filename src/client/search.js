// What the header's search does: on first open it reads every line of the page into groups, the
// glossary first, then each tab in reading order, then each aside, and draws the hits per group
// as the reader types, the best few shown and the rest behind a more-button. A tab's hit closes
// the dialog and lands on its line; an aside's or the glossary's opens that entry at the line.
// `/` or Ctrl+K opens it from anywhere. find.js does the matching.
import { search, snippet } from './find.js';

{
  const ENTRY = 'ds-search';
  // The id a tab's hit borrows, so tabs.js opens its panel and scrolls to it.
  const TARGET = 'ds-search-hit';
  const FOUND = 'ds-search__found';
  const FOUND_MS = 2400;
  // A line of prose, a row or a heading; the innermost one wins.
  const LINES = 'p, li, tr, h1, h2, h3, h4, h5, h6, dt, dd, figcaption, blockquote';
  const HEADINGS = /^H\d$/;
  const HEADING_WEIGHT = 1.25;
  // Text a reader does not read as the line: controls, code, demos, a hint's card and its mark.
  const SKIP = 'pre, nav, button, .ds-demo, .ds-hint__card, .ds-hint__mark, .ds-search';

  const template = document.querySelector(`template[data-ds-entry="${ENTRY}"]`);
  if (template instanceof HTMLTemplateElement) {
    const settings = /** @type {HTMLElement} */ (template.content.querySelector('[data-ds-search]')).dataset;
    const top = Number(settings.dsTop);

    /**
     * @typedef {object} Group
     * @property {string} label
     * @property {string | null} section the tab's id, or null for a dialog entry
     * @property {string} key the tab's id or the entry's key
     * @property {Array<{ text: string, weight: number, el: Element }>} units
     */

    /** @type {Group[] | null} */
    let groups = null;
    let query = '';
    /** @type {{ el: Element, id: string | null } | null} a tab line holding the borrowed id */
    let lent = null;
    /** @type {number | null} the line to show once an entry opens */
    let pending = null;

    /** @param {Node} node */
    const said = (node) => {
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
        acceptNode: (t) => (t.parentElement?.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
      });
      let text = '';
      for (let t = walker.nextNode(); t; t = walker.nextNode()) text += t.nodeValue;
      // A term's mark sat between its word and the punctuation after it.
      return text.replace(/\s+/g, ' ').replace(/ ([,.;:!?»)])/g, '$1').trim();
    };

    /** @param {ParentNode} root */
    const lines = (root) =>
      [...root.querySelectorAll(LINES)]
        .filter((el) => !el.closest(SKIP) && !el.querySelector(LINES))
        .map((el) => ({
          el,
          text: el.tagName === 'TR' ? [...el.children].map(said).filter(Boolean).join(' — ') : said(el),
          weight: HEADINGS.test(el.tagName) ? HEADING_WEIGHT : 1,
        }))
        .filter((unit) => unit.text);

    /** @returns {Group[]} */
    const read = () => {
      const glossary = settings.dsGlossary;
      /** @param {string} key */
      const entry = (key) => document.querySelector(`template[data-ds-entry="${CSS.escape(key)}"]`);
      /** @type {Group[]} */
      const found = [];
      const words = glossary ? entry(glossary) : null;
      if (words instanceof HTMLTemplateElement) {
        found.push({ label: words.dataset.dsTitle ?? glossary ?? '', section: null, key: glossary ?? '', units: lines(words.content) });
      }
      // The first tab is the overview; sections sit in reading order, a group's own page first.
      const tabs = new Map();
      for (const tab of document.querySelectorAll('a[data-ds-tab]')) {
        const id = /** @type {HTMLElement} */ (tab).dataset.dsTab;
        if (!tabs.has(id)) tabs.set(id, (tab.querySelector('span:last-child') ?? tab).textContent?.trim());
      }
      for (const section of document.querySelectorAll('section[id]')) {
        if (tabs.has(section.id)) found.push({ label: tabs.get(section.id), section: section.id, key: section.id, units: lines(section) });
      }
      for (const aside of document.querySelectorAll('template[data-ds-entry][data-ds-page]')) {
        const key = /** @type {HTMLTemplateElement} */ (aside).dataset.dsEntry ?? '';
        if (key === glossary || key === ENTRY) continue;
        const label = /** @type {HTMLTemplateElement} */ (aside).dataset.dsTitle ?? key;
        found.push({ label, section: null, key, units: lines(/** @type {HTMLTemplateElement} */ (aside).content) });
      }
      return found;
    };

    /**
     * @param {string} tag
     * @param {string} name
     * @param {string} [text]
     */
    const make = (tag, name, text) => {
      const el = document.createElement(tag);
      el.className = name;
      if (text !== undefined) el.textContent = text;
      return el;
    };

    /** @param {HTMLElement} results */
    const draw = (results) => {
      groups ??= read();
      results.replaceChildren();
      if (!query.trim()) return;
      let any = false;
      groups.forEach((group, g) => {
        const hits = search(group.units, query);
        if (!hits.length) return;
        any = true;
        const box = make('section', 'ds-search__group');
        const head = make('h3', 'ds-search__head', group.label);
        head.append(make('span', 'ds-search__count', String(hits.length)));
        const list = make('ol', 'ds-search__hits');
        hits.forEach((hit, n) => {
          const item = make('li', 'ds-search__item');
          const link = group.section ? make('a', 'ds-search__hit') : make('button', 'ds-search__hit');
          if (group.section) link.setAttribute('href', `#${TARGET}`);
          else link.setAttribute('type', 'button');
          link.dataset.dsGroup = String(g);
          link.dataset.dsUnit = String(hit.unit);
          for (const part of snippet(group.units[hit.unit].text, hit.ranges)) {
            link.append(part.mark ? make('mark', 'ds-search__mark', part.text) : part.text);
          }
          item.append(link);
          item.hidden = n >= top;
          list.append(item);
        });
        box.append(head, list);
        if (hits.length > top) {
          const more = make('button', 'ds-tag ds-search__more', (settings.dsMore ?? '{n}').replace('{n}', String(hits.length - top)));
          more.setAttribute('type', 'button');
          more.addEventListener('click', () => {
            for (const item of list.children) /** @type {HTMLElement} */ (item).hidden = false;
            more.remove();
          });
          box.append(more);
        }
        results.append(box);
      });
      if (!any) results.append(make('p', 'ds-search__none', settings.dsNone));
    };

    /** @param {Element} el */
    const flash = (el) => {
      el.classList.add(FOUND);
      setTimeout(() => el.classList.remove(FOUND), FOUND_MS);
    };

    const giveBack = () => {
      if (!lent) return;
      if (lent.id === null) lent.el.removeAttribute('id');
      else lent.el.id = lent.id;
      lent = null;
    };

    document.addEventListener('ds-dialog-open', (event) => {
      const { key, body } = /** @type {CustomEvent<{ key: string, body: HTMLElement }>} */ (event).detail;
      if (key === ENTRY) {
        const input = /** @type {HTMLInputElement} */ (body.querySelector('.ds-search__input'));
        const results = /** @type {HTMLElement} */ (body.querySelector('.ds-search__results'));
        input.value = query;
        input.addEventListener('input', () => {
          query = input.value;
          draw(results);
        });
        draw(results);
        input.focus();
        input.select();
      } else if (pending !== null) {
        // The clone is the template's, so its lines come in the same order as when read.
        const el = lines(body)[pending]?.el;
        pending = null;
        if (el) {
          el.scrollIntoView({ block: 'center' });
          flash(el);
        }
      }
    });

    // Capture, ahead of dialog.js: a tab's hit lends its line the id before the link is followed.
    document.addEventListener(
      'click',
      (event) => {
        const hit = event.target instanceof Element ? event.target.closest('.ds-search__hit') : null;
        if (!(hit instanceof HTMLElement) || !groups) return;
        const group = groups[Number(hit.dataset.dsGroup)];
        const unit = Number(hit.dataset.dsUnit);
        if (group.section) {
          giveBack();
          const el = group.units[unit].el;
          lent = { el, id: el.getAttribute('id') };
          el.id = TARGET;
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        pending = unit;
        document.dispatchEvent(new CustomEvent('ds-open', { detail: { key: group.key } }));
      },
      true,
    );

    // After tabs.js has opened the panel: the hash names the tab again, and the id goes back.
    window.addEventListener('hashchange', () => {
      if (location.hash !== `#${TARGET}` || !lent || !groups) return;
      const el = lent.el;
      const section = el.closest('section[id]');
      giveBack();
      if (section) history.replaceState(null, '', `#/${section.id}`);
      el.scrollIntoView({ block: 'center' });
      flash(el);
    });

    document.addEventListener('keydown', (event) => {
      const slash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
      const k = event.code === 'KeyK' && (event.metaKey || event.ctrlKey);
      if (!(slash || k) || document.querySelector('dialog[open]')) return;
      const t = event.target;
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      event.preventDefault();
      document.dispatchEvent(new CustomEvent('ds-open', { detail: { key: ENTRY } }));
    });
  }
}
