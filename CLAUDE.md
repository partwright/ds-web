# ds-web

The shared visual language for the web projects as one npm package: tokens from a TOML file per
theme, Svelte components rendered on the server, page templates, one renderer, a build-time
highlighter, a reference page and the lint consumers run. JavaScript typed by JSDoc; its own
repository, ignored by the lab repo, public on GitHub as `partwright/ds-web`; the web half of [the
design system](../CLAUDE.md), beside [`ds-mobile`](../ds-mobile/CLAUDE.md).
[docs/architecture.md](docs/architecture.md) has the layout and why.

## Commands

- `./check.sh` — `ds tokens`, vitest, eslint, svelte-check, stylelint, `ds lint reference`, the
  build, then the reference-completeness check and the render path. About four seconds; 77 without
  node 22 or `node_modules` (`npm ci`).
- `./dist.sh` — `ds build --out dist/design-system`: `ds.css`, `ds.js`, `theme-*.css`,
  `reference/index.html`, and `story/` rendered from `examples/story/story.toml`.
- `./shots.sh [tab ...]` — recapture `screenshots/` from the reference page, a file per tab; two
  runs of one page give the same bytes, so a changed file is a changed page.
- `node bin/ds.js tokens` — validate the themes, write nothing; `--out DIR` writes the sheets;
  `--themes DIR` adds an app's themes; `--kotlin --out DIR` writes them as Kotlin for ds-mobile
  ([docs/themes.md](docs/themes.md#kotlin)).
- `node bin/ds.js render <template> <doc> --out DIR` — a page from a `.js`, `.json` or `.toml`
  document; `--theme`, `--fragment`, `--favicon`, `--description`, `--lang`, `--inline-fonts`,
  `--parts FILE`, `-- args` as `globalThis.dsArgs`; a story takes `--base DIR` and `--linked`.
  Templates: `reading` and `reading-parts` (an explainer, [docs/reading.md](docs/reading.md);
  `render reading examples/reading/explainer.js`), `story` ([docs/story.md](docs/story.md)),
  `chrome`, `index`, `door`, `shelf`, `console` (an operator's page, `examples/console`).
- `npm run build:ssr` — the client build then the renderer, `dist/ssr/render.js`; `prepare` runs it
  on install.
- `scripts/vendor-ds.sh` — the consumers' copy-in script: `tag` in their `ds.toml` pins a cached
  clone, none links this checkout. A release bumps `version`, dates the CHANGELOG, tags locally and
  pins its consumer; a fix after that is the next version, never a moved tag
  ([docs/consuming.md](docs/consuming.md)).
- `./publish.sh [--dry-run] X.Y.Z` — puts a tag on GitHub, where `release.yml` gates, builds and
  releases it with `scripts/release.sh`; `--dry-run` runs that script locally in a worktree at the
  tag. Run when the owner asks ([docs/releasing.md](docs/releasing.md)).
- **A session cuts the release its consumer needs, without asking**, and pushes nothing: a consumer
  on this machine clones the tag from this checkout. It moves only its own consumer's `tag`; the
  rest move when someone works in them. Not while another session has uncommitted work here: the
  unreleased CHANGELOG section ships whole.

## Layout

- [`bin/ds.js`](bin/ds.js) — the CLI; [`scripts/vendor-ds.sh`](scripts/vendor-ds.sh) — what a
  consumer copies to take it.
- [`src/tokens/`](src/tokens) — the closed schema, the contrast floors, TOML to CSS and to Kotlin.
- [`src/components/`](src/components) — `core`, `chrome`, `reading`, `story`, `console`, and
  `reference` for what only the reference page draws; one folder per component, scoped style inside.
- [`src/client/`](src/client) — the vanilla behaviour a page runs; `index.js` is `ds.js`.
- [`src/templates/`](src/templates), [`src/render/ssr.js`](src/render/ssr.js) — document in, page
  out.
- [`src/lint/consumer.js`](src/lint/consumer.js) — the consumer rule.
- [`themes/`](themes) — one file per theme; with [`palettes/hues.toml`](palettes/hues.toml), the
  only files naming a colour or a face, bar [`src/fonts/`](src/fonts), the faces a page inlines.
- [`src/markdown/`](src/markdown) — explainer Markdown to the reading template's Block tree, and a
  story's Markdown to HTML with the same rules.
- [`reference/`](reference) — every component in every variant, one area of `src/components/` per
  tab (`#/console`); the gate reads the built page.

## Rules

- **Svelte renders, it does not run.** A component is markup plus a scoped style and a JSDoc type on
  `$props()`; no state, no hydration. Behaviour is a module in `src/client/` keyed on a data
  attribute.
- **JSDoc, never TypeScript.** No `.ts`, no hand-written `.d.ts`; `svelte-check` and
  `eslint-plugin-jsdoc` are the type gate.
- **Only `src/tokens/schema.js` knows what a token is called.** The build and the gate read
  `tokenNames()`; scraping names from built CSS would bless whatever a stylesheet mentioned.
- **A style reads `--ds-*` and declares no value.** stylelint fails a literal; an exception is a
  disable comment with its reason.
- **Classes are `ds-<component>`, `__<part>`, `--<variant>`**, and a consumer writes none: it
  composes components or renders a template, and `ds lint` fails anything else.
- **Ports are ports.** The theme CSS matches `tests/golden/` byte for byte; a behaviour change is
  its own commit with a reason.
- **The reference draws everything.** A component folder no page names, or a class no page wears,
  fails the gate.
- **Every theme carries a day/night pair.** Extra schemes sit beside it; the build computes each
  `color-scheme`.
- **Recapture `screenshots/` with `./shots.sh` in the same change as any visual edit**, and commit
  them.
- **Radius only on floating objects**, never on a hairline-divided row.
- **Draw a seam on two sides and clip it, never border one side**; a one-sided border strays when
  the row reflows.
- **Never `border-style: dotted`**: it ties dot size to border width. Dots come from `--ds-dot` and
  `--ds-dot-pitch`.
- **Expect a published palette to fail contrast.** Deviate, and say why in a comment beside the
  value, as `themes/catppuccin.toml` does.
- **Public repository.** Everything here is published: no personal detail, host, address or path
  from a machine; a third-party asset only with a licence that allows redistribution, listed in
  `NOTICE`. A tagged version is published as it stands, so a tag is never moved.
- **GitHub gets the branch `public` alone**, one commit per release, through `publish.sh`; never
  push `main` or a tag before v1.14.0 to `origin`
  ([docs/releasing.md](docs/releasing.md#two-histories)).
- **`screenshots/` is in Git LFS**; nothing that builds reads it, so clones skip the smudge.
- Commits: `ds-web: <imperative>`, explicit paths; no tag but a release's, no push.

## Docs

- [`docs/architecture.md`](docs/architecture.md) — the layout, the two builds, how to add a
  component or a template.
- [`docs/philosophy.md`](docs/philosophy.md) — the style's name, its rules and refusals.
- [`docs/themes.md`](docs/themes.md) — the TOML schema, role names, computed contrast, highlighting,
  `extends`, the Kotlin emitter.
- [`docs/reading.md`](docs/reading.md) — the explainer pipeline, its Markdown dialect and limits.
- [`docs/story.md`](docs/story.md) — the story format, its layouts, the viewer and the templates'
  wiring.
- [`docs/consuming.md`](docs/consuming.md) — the two ways a project builds on this, and the rule it
  accepts.
- [`docs/releasing.md`](docs/releasing.md) — publishing a tag to GitHub, what a release holds.
