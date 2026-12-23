// The document around a full page: what `render()` inlines or links, and the scheme module
// that must run before the first paint.
import { escape } from '../highlight/highlight.js';
import { pageScript } from '../templates/Reading/render.js';
import scheme from '../client/scheme.js?raw';

/** @typedef {import('../types.js').Link} Link */

/**
 * A part the caller links: its own URL, or the URL it stored the part's text under.
 * @param {Link | undefined} link
 * @param {string} text
 * @returns {string | null} null keeps the part inlined
 */
function linked(link, text) {
  if (link === undefined) return null;
  return typeof link === 'function' ? link(text) : link;
}

/**
 * The document shell every full page shares. Each of the theme, the faces, the components'
 * sheet and ds.js is inlined, so the page is one file, or linked where `links` names it. The
 * scheme module always runs inline in the head: a stored scheme applied after the first paint
 * flashes the other one.
 * @param {{ title: string, lang: string, head: string, body: string, sheets: { theme: string, fonts: string, css: string }, ds: string, own: string, links: import('../types.js').Links, favicon?: string, description?: string, extra: string }} page
 */
export function shell({ title, lang, head, body, sheets, ds, own, links, favicon, description, extra }) {
  const meta =
    (description ? `<meta name="description" content="${escape(description)}" />\n` : '') +
    (favicon ? `<link rel="icon" href="${escape(favicon)}" />\n` : '');
  /** @type {string[]} */
  const inline = [];
  let styles = '';
  for (const key of /** @type {const} */ (['theme', 'fonts', 'css'])) {
    const url = linked(links[key], sheets[key]);
    if (url !== null) styles += `<link rel="stylesheet" href="${escape(url)}" />\n`;
    else if (sheets[key]) inline.push(sheets[key]);
  }
  if (inline.length) styles = `<style>\n${inline.join('\n')}</style>\n` + styles;
  const dsUrl = linked(links.js, ds);
  let early = '';
  let script = '';
  if (dsUrl !== null) {
    early = `<script type="module" src="${escape(dsUrl)}"></script>\n`;
    if (own.trim()) script = `\n<script type="module">\nimport { mountDemos } from ${JSON.stringify(dsUrl)};\n${own}</script>`;
  } else {
    const js = pageScript(own, ds);
    if (js.trim()) script = `\n<script type="module">\n${js}</script>`;
  }
  return `<!doctype html>
<html lang="${escape(lang)}" data-ds-scheme="">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escape(title)}</title>
${meta}<script>
${scheme}</script>
${styles}${early}${head}${extra}</head>
<body>
${body}${script}
</body>
</html>
`;
}
