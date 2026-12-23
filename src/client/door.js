// The index's joke: Escape has nothing to close there, so two presses inside DOUBLE_MS show the
// `[data-ds-door="escape"]` overlay for HELD_MS; a click or a third press gives the page back.
import { escapeKey } from './keys.js';

{
  // Interaction facts rather than settings: a double press, and long enough to read three letters.
  const DOUBLE_MS = 600;
  const HELD_MS = 3000;
  const door = /** @type {HTMLElement | null} */ (document.querySelector('[data-ds-door="escape"]'));

  if (door) {
    let last = 0;
    /** @type {ReturnType<typeof setTimeout> | undefined} */
    let timer;
    const hide = () => {
      door.hidden = true;
      clearTimeout(timer);
    };
    door.addEventListener('click', hide);
    document.addEventListener(
      'keydown',
      escapeKey(() => {
        const quick = Date.now() - last < DOUBLE_MS;
        last = Date.now();
        if (!door.hidden) hide();
        else if (quick) {
          door.hidden = false;
          timer = setTimeout(hide, HELD_MS);
        } else return false;
      }),
    );
  }
}
