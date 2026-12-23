// The two levels of an explainer's tabs: each first-level page with the pages under it.

/**
 * @template {{ id: string, under?: string }} P
 * @param {P[]} pages in reading order
 * @returns {Array<{ page: P, kids: P[] }>}
 */
export function grouped(pages) {
  return pages.filter((p) => !p.under).map((page) => ({ page, kids: pages.filter((k) => k.under === page.id) }));
}

/**
 * Whether a page starts hidden: every first-level panel but the first, and every second-level
 * page; a group's own page shows inside its hidden group.
 * @template {{ id: string, under?: string }} P
 * @param {P[]} pages
 * @returns {Map<string, boolean>}
 */
export function hiddenAtFirst(pages) {
  /** @type {Map<string, boolean>} */
  const hidden = new Map();
  grouped(pages).forEach(({ page, kids }, i) => {
    hidden.set(page.id, kids.length ? false : i > 0);
    for (const kid of kids) hidden.set(kid.id, true);
  });
  return hidden;
}
