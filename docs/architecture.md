# Architecture

One npm package, `@partwright/design-system`, JavaScript typed by JSDoc and checked by
`svelte-check`. It holds the tokens, every component, every page template, one renderer and the
consumer lint. A consumer either imports components into its own Vite app or runs `ds
render <template> <doc>` and gets HTML, CSS and JS back; nothing else in the lab writes markup for
the web.

## Layout

```
bin/ds.js               the CLI: tokens, build, render, lint, layouts
themes/*.toml           one file per theme, the only files naming a colour; src/fonts the face
palettes/hues.toml      seed hues for marks and icons; no build reads it
src/
  tokens/               schema.js (closed schema, token names), contrast.js (WCAG floors),
                        build.js (TOML to theme-<name>.css, `extends`), kotlin.js (the themes as
                        Kotlin for ds-mobile)
  css/reset.css         the little of a reset worth having, the page's ground and the focus ring
  components/<area>/    core chrome reading story console, and reference (what only the reference page
                        draws); <Name>/<Name>.svelte with a scoped style; <area>/index.js names
                        the area, components/index.js the whole
  client/               vanilla modules a rendered page runs; index.js is the one bundle, ds.js
  highlight/            the six-role highlighter; code links (python.js, kotlin.js, code.js),
                        source excerpts and file views for the reading pipeline
  markdown/             explainer Markdown to a Block tree: the dialect, trees, diagrams; prose.js
                        renders a story's Markdown with the same rules for code and quantities
  fonts/                Inter and JetBrains Mono for a page that inlines its faces; MONO is the
                        console's one face
  templates/<Name>/     <Name>.svelte plus render.js: how a document becomes props; Reading and
                        ReadingParts ([reading.md](reading.md)), Story, Chrome, Index, Door and
                        Shelf ([story.md](story.md)), Console
  render/ssr.js         render(template, doc, options) and renderReference(); built to dist/ssr
  lint/                 consumer.js, the rule `ds lint` applies; face.js, the font-family rule
  types.js              every JSDoc typedef a consumer imports
reference/              App.svelte and pages/<area>.svelte: every component, every variant
tests/                  vitest; golden/ holds the Python build's theme CSS
vitest.consumer.config.js  a consumer's own tests, rooted at the caller, with the Svelte plugin
scripts/vendor-ds.sh    copied into each consumer: a tag's cached clone or this checkout, linked
```

## Why this shape

**Svelte is a server-side templating language here.** A component renders markup and carries a
scoped `<style>`; it holds no client state. Behaviour is a vanilla module in `src/client/` keyed on
a data attribute, so a rendered page ships no Svelte runtime and no hydration. One renderer serves
the reference page, `ds render` and a consumer's own build, which is what stops the chrome being
drawn three times as the homepage once did.

**Two Vite builds.** `vite build` compiles `src/components/index.js` for its CSS and
`src/client/index.js` for its JS, giving `dist/ds.css` and `dist/ds.js`; the components' JS is
dropped after the write, since nothing runs it. `vite build --ssr` bundles `src/render/ssr.js` into
`dist/ssr/render.js`, which reads the two files beside it, so `npm run build:ssr` runs both and
`prepare` runs it on install.

**Classes stay `ds-<component>`, `ds-<component>__<part>`, `ds-<component>--<variant>`** in the
rendered HTML, so a built page is readable and the gate can count them. Svelte adds its scoping hash
beside them; the gate ignores it. A consumer never writes a `ds-` class: `ds lint` fails it.

**Styles read `--ds-*` tokens only.** stylelint enforces it over every component: no colour literal,
no `font-family` or `font-size` without a token, no `box-shadow`, no gradient, no `border-style:
dotted`, no `px` outside `@media`, `@container` and `outline-offset`. An exception is a
`stylelint-disable-next-line` with its reason beside it; the config refuses one without.

**The tokens are a port, byte for byte.** `tests/golden/` holds what the Python build wrote, and the
test fails on the first byte that differs. A change to the generated CSS is a separate commit with
its reason and a regenerated fixture.

**The reference page is the gate.** `check.sh` fails a component folder no reference page names and
a `ds-*` class `ds.css` defines that the built reference never wears.

## Adding a component

1. `src/components/<area>/<Name>/<Name>.svelte`: a scoped `<style>` reading tokens and a JSDoc type
   on `$props()`. Variants are a closed set, a modifier class each.
2. One export line in `src/components/<area>/index.js`.
3. Draw every variant in `reference/pages/<area>.svelte`, composing the component.
4. `./check.sh`.

## Adding a template

`src/templates/<Name>/<Name>.svelte` and `render.js` exporting `{ component, title, props }`, and
optionally `defaults` (options the document sets, the caller's flags win: theme, lang, faces,
favicon), `script` (the page's own module, run after `ds.js` with `mountDemos` in scope), `css` (a
sheet after `ds.css`, as an explainer's demos add) and `parts` (the `--parts` JSON); one line in
`src/templates/index.js`. A full page wraps any template in the same shell, so `favicon` and
`description` reach every one. The document shape is a typedef in `src/types.js`.
