// The one key map every page shares. Across = next item at this level (Alt: one level up),
// down/up = into/out of the hierarchy. event.code, so vim keys survive Alt and non-Latin layouts.

/** @type {Record<string, number>} */
const ACROSS = { ArrowRight: 1, ArrowLeft: -1, KeyL: 1, KeyH: -1 };
/** @type {Record<string, number>} */
const DOWN = { ArrowDown: 1, KeyJ: 1, ArrowUp: -1, KeyK: -1 };

/**
 * @typedef {(step: number) => boolean | void} Move a move returning false leaves the key alone
 */

/** @param {EventTarget | null} target */
function typing(target) {
  return (
    target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  );
}

/**
 * An open dialog or popover owns the keys: Escape closes it, not the level under it.
 * @param {KeyboardEvent} event
 */
function ours(event) {
  return (
    !(event.metaKey || event.ctrlKey || event.shiftKey) &&
    !typing(event.target) &&
    !document.querySelector(':popover-open, dialog[open]')
  );
}

/**
 * A keydown handler; a missing move, or one returning false, leaves the key to the browser.
 * @param {{ across?: Move, jump?: Move, down?: Move, up?: Move }} moves
 * @returns {(event: KeyboardEvent) => void}
 */
export function cursorKeys({ across, jump = across, down, up }) {
  return (event) => {
    if (!ours(event)) return;
    const step = ACROSS[event.code];
    const drop = event.altKey ? undefined : DOWN[event.code];
    let move;
    if (step) move = event.altKey ? jump : across;
    else if (drop === 1) move = down;
    else if (drop === -1) move = up;
    if (!move || move(step) === false) return;
    event.preventDefault();
  };
}

/**
 * @param {() => boolean | void} up returning false leaves Escape to the browser
 * @returns {(event: KeyboardEvent) => void}
 */
export function escapeKey(up) {
  return (event) => {
    if (!ours(event) || event.altKey || event.key !== 'Escape') return;
    if (up() === false) return;
    event.preventDefault();
  };
}
