// The renderer: template name plus document in, page out. Built by `vite build --ssr` into
// dist/ssr/render.js, which a consumer imports or `ds render` drives. Reads the built ds.css
// and ds.js beside it, so the client build must have run first (build:ssr does both).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render as svelteRender } from 'svelte/server';
import { fontsCss, INTER } from '../fonts/index.js';
import { render as renderTheme, schemes, themes } from '../tokens/build.js';
import { TEMPLATES } from '../templates/index.js';
import { NO_ICON, pageScript } from '../templates/Reading/render.js';
import { shell } from './shell.js';
import App from '../../reference/App.svelte';
import picker from '../../reference/picker.js?raw';
import play from '../../reference/play.js?raw';

/** @typedef {import('../types.js').Rendered} Rendered */
/** @typedef {import('../types.js').RenderOptions} RenderOptions */

// src/render and dist/ssr sit at the same depth, so the package root is two levels up in both.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DEFAULT_THEME = 'mono';

/** @param {string} name */
function built(name) {
  const file = path.join(ROOT, 'dist', name);
  if (!fs.existsSync(file)) {
    throw new Error(`${file} is missing: run \`npm run build:ssr\` in ${ROOT} first`);
  }
  return fs.readFileSync(file, 'utf8');
}

/**
 * @param {string} name
 * @returns {import('../types.js').Theme}
 */
function theme(name) {
  const found = themes().find((t) => t.meta.name === name);
  if (!found) throw new Error(`no theme ${name}; one of ${themes().map((t) => t.meta.name).join(', ')}`);
  return found;
}

/** @param {string} template */
function lookup(template) {
  const found = TEMPLATES[template];
  if (!found) {
    throw new Error(`unknown template ${template}; one of ${Object.keys(TEMPLATES).join(', ')}`);
  }
  return found;
}

/**
 * The caller's options over the document's own; an option the caller left undefined keeps the
 * document's.
 * @param {import('../templates/index.js').Template<unknown>} found
 * @param {unknown} doc
 * @param {RenderOptions} options
 * @returns {RenderOptions}
 */
function settle(found, doc, options) {
  const given = Object.fromEntries(Object.entries(options).filter(([, v]) => v !== undefined));
  return { ...found.defaults?.(doc), ...given };
}

/**
 * @param {string} template a key of TEMPLATES
 * @param {unknown} doc the template's document
 * @param {RenderOptions} [options]
 * @returns {Rendered}
 */
export function render(template, doc, options = {}) {
  const found = lookup(template);
  options = settle(found, doc, options);
  const { theme: themeName = DEFAULT_THEME, fragment = false, lang = 'en', inlineFonts = false, favicon, description } = options;
  // Theme, then the faces overriding its font tokens, then the components: the cascade decides.
  const sheets = {
    theme: renderTheme(theme(themeName)) + '\n',
    fonts: inlineFonts ? fontsCss(inlineFonts === true ? INTER : inlineFonts) : '',
    css: found.css ? found.css(doc, built('ds.css')) : built('ds.css'),
  };
  const ds = built('ds.js');
  const own = found.script ? found.script(doc) : '';
  const { head, body } = svelteRender(found.component, { props: found.props(doc, options) });
  const html = fragment
    ? body
    : shell({ title: options.title ?? found.title(doc), lang, head, body, sheets, ds, own, links: options.links ?? {}, favicon, description, extra: options.head ?? '' });
  return { html, css: sheets.theme + sheets.fonts + sheets.css, js: pageScript(own, ds) };
}

/**
 * What `--parts` writes: a template's sections for a host page that brings its own shell.
 * @param {string} template
 * @param {unknown} doc
 * @returns {unknown}
 */
export function renderParts(template, doc) {
  const found = lookup(template);
  if (!found.parts) throw new Error(`the ${template} template writes no parts`);
  return found.parts(doc, { css: built('ds.css'), js: built('ds.js') });
}

/**
 * The reference page, for `ds build`: every component in every variant, with a theme, scheme and
 * width picker and the play buttons. Links the sheets beside it rather than inlining them, so the
 * picker can swap themes. The scripts are inlined, so the page works opened from disk.
 * @returns {string} HTML for `<out>/reference/index.html`
 */
export function renderReference() {
  const all = themes();
  const extra = [...new Set(all.flatMap((t) => schemes(t).slice(2)))];
  const { head, body } = svelteRender(App, {
    props: { themes: all.map((t) => ({ name: t.meta.name, label: t.meta.label })), schemes: extra },
  });
  const links = all
    .map((t) => `<link rel="stylesheet" href="../theme-${t.meta.name}.css" data-theme="${t.meta.name}" />`)
    .join('\n');
  const js = built('ds.js');
  // Inline: a browser refuses a module by src on a page opened from disk, and the tabs with it.
  const script = js.trim() ? `\n<script type="module">\n${js}</script>` : '';
  return `<!doctype html>
<html lang="en" data-ds-scheme="">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Design system - reference</title>
<link rel="icon" href="${NO_ICON}" />
<link rel="stylesheet" href="../ds.css" />
${links}
${head}</head>
<body>
${body}
<script>
${picker}
${play}</script>${script}
</body>
</html>
`;
}
