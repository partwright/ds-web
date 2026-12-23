// What a `[data-ds-tree]` does. A click or Tab selects a row, not a hover: on the way to a
// preview's file link the pointer crosses other rows. The selection stays until another row
// takes it.
{
  for (const tree of document.querySelectorAll('[data-ds-tree]')) {
    /** @param {string | undefined} i */
    const select = (i) => {
      for (const node of tree.querySelectorAll('[data-i]')) {
        const on = /** @type {HTMLElement} */ (node).dataset.i === i;
        node.classList.toggle(node.matches('li') ? 'is-selected' : 'is-shown', on);
      }
    };
    for (const row of tree.querySelectorAll('li[data-i][tabindex]')) {
      const i = /** @type {HTMLElement} */ (row).dataset.i;
      row.addEventListener('focus', () => select(i));
      row.addEventListener('click', () => select(i));
    }
    select(/** @type {HTMLElement | null} */ (tree.querySelector('li.is-default'))?.dataset.i);
  }
}
