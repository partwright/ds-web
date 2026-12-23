# Building a project on this

## Taking it as a dependency

A consumer copies [`scripts/vendor-ds.sh`](../scripts/vendor-ds.sh) into its own `scripts/`
unchanged, runs it before its build, and calls `vendor/design-system/bin/ds.js` directly; it
installs no `node_modules` of its own for the system. The script also writes `vendor/layouts.json`
from `ds layouts`, for a consumer that builds prompts from the story layouts. `--help` prints its
usage.

- **Pinned:** `tag = "v1.0.0"` in the consumer's `ds.toml`. The script clones the system at that tag
  into `~/.cache/design-system/<tag>/` once per machine, runs `npm ci` and `npm run prepare` there
  (the client build then the renderer: `ds.css`, `ds.js`, `dist/ssr/render.js`), and links
  `vendor/design-system` to it. A tag rather than a branch, because a consumer's output should
  change when its owner decides, not when this repository moves; a tag never moves, so its build is
  cached and never rebuilt.
- **Live:** no `tag`. The script links the checkout it finds up the tree, the first repository above
  the consumer holding `projects/design-system/ds-web`, and rebuilds its renderer when `src/` or
  `themes/` is newer than the last build: for working on the system and a consumer together.
- **`--copy`** in either mode writes a real copy, without `.git`, for a Docker context, which a
  symlink out of the context cannot cross.

A tag is cloned from the checkout up the tree when that holds it, so a release is usable on this
machine the moment it is tagged. Elsewhere `DS_GIT` serves it, by default the public repository
`https://github.com/partwright/ds-web.git`: there a release exists once it is published
([releasing.md](releasing.md)). A project outside the lab can skip the script and the clone: the
release's source tarball holds the renderer already built.

## Releasing

Whoever needs the release cuts it, an agent session included: waiting for the owner to tag left
consumers linked to the live checkout, where the next edit here changes their output unasked. The
steps keep that safe: a tag never moves, and a consumer changes only when its own `tag` does.

1. Bump `version` in `package.json` and date the `CHANGELOG.md` entry, its list saying what a
   consumer must change.
2. `git tag vX.Y.Z` here, locally.
3. The consumer the release is for sets `tag = "vX.Y.Z"` in its `ds.toml`, takes this checkout's
   `scripts/vendor-ds.sh` if its copy is older, and runs its gate. A change the CHANGELOG says a
   consumer must act on does the same in every consumer.

Nothing is pushed: the owner publishes the tag with `publish.sh` when a build elsewhere needs it
([releasing.md](releasing.md)).

A tag is never moved or deleted once a consumer pins it: a fix after the dry run is the next
version, so a cached build always matches its name.

## Two ways in

**Render a template.** `ds render <template> <doc> --out DIR` takes a `.js` module whose default
export is the document, or a `.toml` or `.json` file, and writes `index.html` with the stylesheet
and the client script inlined, so the page is one file. `--theme <name>` picks a theme, mono by
default; `--fragment` returns the markup alone, for a page that wraps it. `--favicon FILE|URL` sets
the tab's icon on any template, a file inlined as a `data:` URL so the page stays one file,
`--description TEXT` writes the meta line, `--lang CODE` the page's language and `--inline-fonts`
embeds Inter and JetBrains Mono for a page that must open offline. A document the template refuses
prints its problems one per line and exits 1. The templates:

- `reading`, an explainer's offline page from its `.js` definition, and `reading-parts`, its
  `--parts` JSON back in the site's Chrome ([reading.md](reading.md)); words after `--` reach the
  definition as `globalThis.dsArgs`.
- `story`, a TOML story of laid-out pages ([story.md](story.md)); `ds render
  story <light> <dark> --moods` puts two moods on one page; `--base DIR` reads its media there
  rather than beside the TOML, `--linked` keeps the srcs as written.
- `console`, an operator's page from a JSON `ConsoleDocument`: readouts, one form of knobs, folds of
  tables, specs, forms, text and code; `refresh` seconds keeps the readouts, the notice and `live`
  folds current. `tabs` instead gives each tab its own readouts, knobs and folds, or a second strip
  of `tabs`, all in the one document, so switching loses no typing and no socket; a form posted from
  a tab should redirect to `#/<id>`. It embeds JetBrains Mono by default. A server renders it per
  request and takes the forms' posts;
  [`examples/console/console.json`](../examples/console/console.json) is one.
- `chrome`, the site's frame around a fragment; `index`, a front page of tabbed groups of works;
  `door`, an entrance alone; `shelf`, a list of stories as cover cards.

The same renderer is `import('@partwright/design-system/render')`: `render(template, doc, options)`
returning `{ html, css, js }`, and `renderParts`, for a build script that assembles its own page. A
site that serves its sheets and script as cached files passes `links`: `{ theme, fonts, css, js }`,
each a URL or a function that stores the part's text (under a hashed name, say) and returns its URL;
a part left out stays inlined. The scheme module stays inline in the head either way, since a stored
scheme applied after the first paint flashes the other one. `head` adds tags after the system's: a
robots line, a page script that imports from `ds.js`. `title` names the tab where the document's own
title is not the one a reader should see there.

**Import components.** A project with its own Vite app imports from `@partwright/design-system` and
renders them on the server through `svelte/server`, the way `src/render/ssr.js` does. It links
`ds.css`, one `theme-<name>.css` and `ds.js` from `ds build --out DIR`, theme first so the cascade
can override a token. The components carry no client code: `ds.js` is the one script, keyed on data
attributes, and a page that includes it needs nothing else. A page script of the consumer's own
imports from it rather than copying it: `keys` is the key map every page shares (`keys.cursorKeys`,
`keys.escapeKey`), `mountDemos` draws an explainer's demos.

Either way the page sets `data-ds-scheme` on `<html>` to force a scheme; empty, the machine's
preference decides.

## The rule

**A consuming project composes components and renders templates. It writes no CSS, no `<style>`, no
`ds-` class and no `--ds-` property of its own.** Layout, colour, type and spacing all live in the
system; a page that needs an arrangement the system lacks asks for a component, not a stylesheet.

That rule is worth nothing as a convention; it survives about a month. So it is
[`src/lint/consumer.js`](../src/lint/consumer.js), and every project built on the system calls it
from its own `check.sh`:

```bash
node vendor/design-system/bin/ds.js lint src scripts
```

It walks `.svelte`, `.html`, `.js`, `.mjs` and `.py` files, skipping `node_modules`, `dist`,
`vendor`, `.git` and `.venv`, and fails any `.css` file, any `<style`, any `class="..."` naming a
`ds-` class and any `--ds-` property. One stylesheet passes: a generated `fonts.css` the consumer
lists in a `ds.toml` beside its `package.json`:

```toml
allow = ["src/fonts.css"]
```

A self-hosting site has to write the `@font-face` rules, and then its theme's `--ds-font-*` tokens
point at that face. An allowed sheet is no free zone: `ds lint` runs the system's own stylelint
rules over it (tokens only, no literal colour, size or face outside `@font-face`) and fails any
`ds-` selector and any `--ds-` declaration but the face tokens. A listed sheet a build has not
generated yet is skipped.

An explainer whose demos draw their own visualisation lists that one sheet too, `web/demo.css`, and
names it as `demoStyles` in its definition; the page loads it after `ds.css`. It styles the demo's
own elements, never a `ds-` class.

One script may name classes: the explainer's demo script, `demos = "web/app.js"` in the same file. A
demo makes its controls at runtime, after any component rendered, so it puts the `ds-demo__*` parts
the Demo component styles on its own elements (`ds-demo__chips`, `ds-demo__readout`, ...). Any other
`ds-` name fails there as everywhere.

## Testing a consumer

A consumer's test that imports the pipeline (`src/markdown/pipeline.js`) reaches `.svelte` files, so
vitest needs the Svelte plugin. The system's `vitest.consumer.config.js` brings it and roots the run
at the caller, so the system's own tests stay out:

```bash
node vendor/design-system/node_modules/.bin/vitest run \
  --config vendor/design-system/vitest.consumer.config.js --dir tests
```

It runs from the vendored checkout, whose `node_modules` hold vitest and the plugin; a package
installed from git carries neither, both being development dependencies here.

## Highlighting code

`import { highlight, block } from '@partwright/design-system/highlight'`: `highlight(source,
language)` returns the source as HTML with six kinds of span in it; `block` wraps it in the code
element. It knows Python, JavaScript, shell, CSS, HTML, TOML and Go, and an unknown language
degrades to numbers and punctuation rather than throwing in the middle of a build; `languages()`
lists them. The Code component styles highlight.js's and Prism's class names to the same six roles,
so a project that already runs one of those has nothing to map.

## When a component earns its place here

When the same appearance is wanted in two projects, or twice in one project where the two copies
would drift apart. Variants are modifier classes from a closed set, never a boolean that branches
inside CSS. The gate enforces the other half: every component is drawn on the reference page, so
nobody uses one they cannot look at first.

## When something looks wrong

Fix the layer, never the instance. If the fix needs a value that does not exist, the change is a new
token in every theme, not one literal at one call site. See [themes.md](themes.md) for the schema,
[architecture.md](architecture.md) for the layout and [philosophy.md](philosophy.md) for what the
style is and what it refuses.
