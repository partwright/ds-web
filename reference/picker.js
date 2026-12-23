// The reference page's theme, scheme and width picker. Toggles whole stylesheets rather than
// rewriting variables: each theme is one file and only one may be live. The query string wins over
// the remembered choice, so a capture or a link names exactly one combination.
//
// A width other than full shows the page again in an iframe that wide: a media query answers to
// the viewport, and a frame is a viewport, so the components' own breakpoints fire as on a phone.
// A narrower wrapper would leave every @media rule reading the window. The page in the frame
// (`?framed`) hides its head and remembers nothing; the outer strip drives its tab.
const themes = document.querySelectorAll('link[data-theme]');
const theme = /** @type {HTMLSelectElement} */ (document.getElementById('theme'));
const scheme = /** @type {HTMLSelectElement} */ (document.getElementById('scheme'));
const width = /** @type {HTMLSelectElement} */ (document.getElementById('width'));
const head = /** @type {HTMLElement} */ (document.getElementById('reference-head'));
const sheet = /** @type {HTMLElement} */ (document.getElementById('reference-sheet'));
const viewport = /** @type {HTMLElement} */ (document.querySelector('[data-ds-viewport]'));
const frame = /** @type {HTMLIFrameElement} */ (viewport.querySelector('iframe'));
const strip = document.querySelector('[data-ds-tabs]');
/** Device widths in CSS pixels: a small Android phone, and a tablet held upright. */
const WIDTHS = /** @type {Record<string, number>} */ ({ phone: 360, tablet: 800 });
const query = new URLSearchParams(location.search);
const framed = query.has('framed');

/** @param {string} hash */
const frameTo = (hash) => {
  const url = new URL(location.href);
  url.search = new URLSearchParams({ theme: theme.value, scheme: scheme.value, framed: '1' }).toString();
  url.hash = hash;
  if (frame.src !== url.href) frame.src = url.href;
};

const apply = () => {
  themes.forEach((link) => {
    if (link instanceof HTMLLinkElement) link.disabled = link.dataset.theme !== theme.value;
  });
  document.documentElement.dataset.dsScheme = scheme.value;
  if (framed) return;
  try {
    localStorage.setItem('ds-reference', JSON.stringify([theme.value, scheme.value, width.value]));
  } catch {
    // Storage refused: the choice lasts the page.
  }
  const px = WIDTHS[width.value];
  sheet.hidden = Boolean(px);
  viewport.hidden = !px;
  if (px) {
    frame.width = String(px);
    frameTo(location.hash);
  } else {
    frame.removeAttribute('src');
  }
};
try {
  const [t, s, w] = JSON.parse(localStorage.getItem('ds-reference') ?? '[]');
  if (t) theme.value = t;
  if (s) scheme.value = s;
  if (w) width.value = w;
} catch {
  // Nothing remembered.
}
if (query.has('theme')) theme.value = query.get('theme') ?? '';
if (query.has('scheme')) scheme.value = query.get('scheme') ?? '';
if (query.has('width')) width.value = query.get('width') ?? '';
if (framed) {
  head.hidden = true;
  width.value = '';
}
theme.addEventListener('change', apply);
scheme.addEventListener('change', apply);
width.addEventListener('change', apply);
// The outer strip's tab, followed in the frame: a hash-only src change is a same-document
// navigation, which the frame's tabs.js hears as a hashchange.
document.addEventListener('ds-tab', (event) => {
  if (!framed && !viewport.hidden && event.target === strip) frameTo(`#/${/** @type {CustomEvent} */ (event).detail.id}`);
});
apply();
