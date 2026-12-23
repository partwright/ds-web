// The one client bundle, `ds.js`: every module runs on load against the data attribute its
// component writes, and does nothing on a page without one.
//   hint.js    `[data-ds-hint]` cards, hover and click
//   scheme.js  `data-ds-scheme` on the root and every `[data-ds-scheme-switch]`
//   tabs.js    `[data-ds-tabs]` strips, the open tab in the hash (keys.js maps the arrows)
//   door.js    the index's double-Escape `[data-ds-door]` overlay
//   dialog.js  the shared `[data-ds-dialog]` and its `[data-ds-open]` openers
//   tree.js    `[data-ds-tree]` row selection
//   live.js    `iframe[data-ds-live]` frames: sheets, scheme, height
//   gallery.js the page's `[data-ds-gallery-view]` picture viewer and its `[data-ds-gallery]` openers
//   search.js  the reading template's search, in the dialog entry `ds-search`
//   refresh.js `[data-ds-refresh]` regions reread from the server on a timer, busy while slow
//   submit.js  `[data-ds-submit]` selects that post their form when set; a posting form is busy
//   fold.js    a fold's `[data-ds-fold-raw]` button, its record in place of its body
// Exports: `mountDemos`, which a page's demo script hands the explainer's demos, and `keys`, the
// key map a consumer's own page script composes (`keys.cursorKeys`, `keys.escapeKey`).
import './hint.js';
import './scheme.js';
import './tabs.js';
import './door.js';
import './dialog.js';
import './tree.js';
import './live.js';
import './gallery.js';
import './search.js';
import './refresh.js';
import './submit.js';
import './fold.js';
export { mountDemos } from './demo.js';
export * as keys from './keys.js';
