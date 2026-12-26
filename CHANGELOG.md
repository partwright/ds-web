# design-system

## 1.15.0 - 2026-12-26

Nothing for a web consumer to change. ds-mobile's lengths grow by a quarter.

- The Kotlin emitter writes lengths at 100 % density: a rem is 20 dp or sp, was 16, and a px grows
  with it, so mono's spacing goes by 7 dp. The hairline stays 1 dp, and takes px only.
- `Tokens.kt` gains `DensityTokens`, what no theme varies: target 44, button 48, the floors (target
  36, text 9), percents 75 to 125 in steps of 5, 100 normal. `DENSITY` in `schema.js` holds them.
- The philosophy: density is a percent with floors, a narrow sheet changes shape, an icon button's
  press blooms.
- `publish.sh --dry-run` builds in a worktree at the tag instead of a clone, so nothing is repacked;
  a dry run takes 20 s.

## 1.14.2 - 2026-12-23

Nothing for a consumer to change.

- Releases are built by GitHub Actions on a pushed tag (`release.yml`, `scripts/release.sh`);
  `publish.sh` only snapshots the tag and pushes it, and prints the run to watch.

## 1.14.1 - 2026-12-23

Nothing for a consumer to change.

- The gate reads vitest's summary on a runner that forces colour, so CI passes on GitHub.
- Releases publish one commit per version from a local `public` branch; the screenshots live in Git
  LFS and every clone skips them.

## 1.14.0 - 2026-12-23

A consumer changes only its `tag`, and takes `scripts/vendor-ds.sh` again outside the lab.

- Apache-2.0, with a `NOTICE` for the two fonts (OFL) and the Catppuccin palette (MIT).
- `scripts/vendor-ds.sh` clones a tag the checkout lacks from the public repository by default,
  `DS_GIT` still overriding it.
- `publish.sh` puts a tag on GitHub as a release: a source tarball with the renderer built, the
  static files, `SHA256SUMS` ([docs/releasing.md](docs/releasing.md)); CI repeats the gate and the
  build on every push.
- `screenshots/` is in Git LFS; `scripts/vendor-ds.sh` clones without it, git-lfs or none.

## 1.13.0 - 2026-12-23

A consumer changes only its `tag`.

- A console draws its dialog on every page, empty without `dialogs`: a script that fetched an entry
  and sent `ds-open` found no dialog on a page that loaded without one, and nothing opened.
- A readout's list takes a `pager`: links under it, each `{ text, href?, current? }`, worded and
  addressed by the consumer.

## 1.12.0 - 2026-12-23

A consumer changes only its `tag`.

- A console reads a record: `dialogs` opened over the page, 50 sizes wide, the one marked `open`
  shown as it loads; a fold or a dialog holds `{ kind: 'fold' }` blocks, nested to any depth, each a
  small row with a muted `note` and a `raw` button showing that part's JSON in its place.
- `DialogEntry` takes `narrow` and `open`, the same two, for any template.

## 1.11.0 - 2026-12-16

A consumer changes only its `tag`.

- A console's tab takes `tabs` of its own: a second strip under its readouts, each inner tab with
  its readouts, knobs and folds. One level, and the hash holds the inner tab too.

## 1.10.1 - 2026-12-16

A consumer changes only its `tag`.

- A `Knobs` form with fewer groups than fit keeps them one column wide, where it used to stretch
  them: a lone group across the sheet set each control far from its name. A `wide` group still takes
  the row.

## 1.10.0 - 2026-12-16

A consumer changes its `tag`, and looks at its pages: a choice, a button, a link in a band and a
focused field all draw differently. Two things are gone, and only a consumer using one has more to
do:

- `Text` has no `tone`, and neither has a console's `text` block: drop the prop.
- The classes `ds-text--faint` and `ds-readout__value--*` do not exist: a toned value is a `ds-tag`.

What looks different:

- A choice is bold with a bar along its foot and no longer filled with the accent: a pressed toggle,
  a demo's pressed chip, a nested tab. The open tab of a first-level strip is bold too, its bar in
  ink. The bold is a stroke on the same letters, so pressing moves nothing.
- A button's colour is its role. One without a tone stands on the raised ground; `danger` keeps its
  red edge; `tone="primary"` on a `Tag` with `href`, `button` or `submit` is the screen's one ink
  fill. A console's settings form wears it by itself, a fold's form does not; a `Knobs` drawn by
  hand takes `primary`. A page that draws its own main action may set it, on one button at most.
- A toned value in a `Readout`'s row or item has the tag's square before it, so its tone is not told
  by colour alone. A value without a tone is as it was.
- A link in a `Masthead` or a `Plate` and a `LabelCard`'s name are underlined at rest.
- A focused text field, text area or select has an ink edge twice the hairline, inwards, in place of
  the accent outline; a refused one keeps the danger colour. Everything else keeps the keyboard
  outline.
- What has to be read is `muted`, no longer `faint`: placeholders, field labels, hints, captions,
  notes, line numbers, disabled values. `faint` is left on marks.
- Catppuccin's light `danger` and `warn` are darker, #ac0c2f and #7e4f08, so the tint behind a state
  shows: 16% where it was 4%. Every tint is computed to 4.55:1, a margin over the floor of 4.5, so
  its dark tints are a shade lighter. Mono's are as they were.

## 1.9.0 - 2026-12-16

A consumer changes only its `tag`. A code block's text changes face and grows to its set size.

- A `Code` block, and a demo's readout, is set in the theme's mono. Its inner element had kept the
  browser's own, which drew Cyrillic in a serif face and everything a fifth smaller.
- A `ConsoleDocument` takes `tabs`, each with its own `readouts`, `knobs` and `folds`, under one
  notice; the open tab is in the hash. A document without them draws as before.
- A fold holds a `code` block: `text`, an optional `language`, `wrap`.

## 1.8.0 - 2026-12-16

A consumer changes only its `tag`, and every status `Tag` on its pages changes look: the border and
the uppercase go, and a small square stands before the word. What acts looks as it did. A busy,
refused or long state now has a look of its own.

- A status `Tag` (no `href`, `button` or `submit`) is a square and its word, in the case it was
  written in. The square is full for `danger`, a thick frame for `warn`, lower half for `busy`, a
  core for `ok`, hollow for none. `warn` and `danger` alone stand on a tint of their tone, in the
  strong weight. The archived mark of a `LabelCard`, a `Readout`'s state and reporting tags, and a
  console's notice follow. A tag is wider by its square, and its word starts further in.
- `tone="busy"`: work under way; a console's `state`, `tags` and `notice` take it too.
- Two tokens, `--ds-warn-tint` and `--ds-danger-tint`, computed per scheme so the word keeps 4.5:1;
  in Catppuccin's light scheme that leaves the tint barely visible. `ds tokens --kotlin` writes them
  as each scheme's `tints`.
- `Progress` in core: a native progress bar under its label, determinate with its share read out, or
  indeterminate.
- `Field` takes `error`, the message under the control; `Input`, `Textarea` and `Select` draw a
  danger border on `aria-invalid="true"`. A console `Knob` takes `error` and does both.
- A posting form and its button are `aria-busy` (`submit.js`); a busy `Tag` button stops acting and
  counts dots. A `Refresh` region whose reread takes over 400 ms is `aria-busy`, an accent block
  crossing its top edge. Under reduced motion both indeterminate looks are dotted.
- Long values break rather than widen a phone's page: body text breaks an unbroken token where it
  must, `Spec` and `Table` cells break anywhere, a `Tag` wraps inside its own box, a `Readout`'s
  field keeps to half its row and a value to half its line, a `Knob`'s name keeps 40% beside a long
  choice.
- The reference page: a width switch (full, phone 360, tablet 800) showing the page in a frame of
  that width, so the components' media queries fire; every tab grouped under headings; sample copy
  in three lengths from `reference/fixtures/copy.js`; play buttons beside the specimens that change
  state.

## 1.7.0 - 2026-12-14

A consumer changes only its `tag`; nothing existing moved.

- `ds tokens --kotlin --package NAME` with an app's package writes no `Tokens.kt` and imports the
  types from `ds.tokens`, so an app's own themes compile beside ds-mobile's library.
- `scripts/vendor-ds.sh` takes `DS_GIT` from the environment: ds-mobile's cached clone, outside the
  lab, tells it where the web half lives.

## 1.6.0 - 2026-12-14

A consumer changes only its `tag`. A `mono` page on a machine without Berkeley Mono but with
JetBrains Mono installed now draws in JetBrains Mono, not SF Mono.

- `ds tokens --kotlin --out DIR` writes the themes as Kotlin for ds-mobile: the types from the
  schema, a value per theme with every scheme, `--package` to name the package.
- A theme may `extends = "<theme>"` and name only what it changes; the merged theme is validated
  whole. `ds tokens --themes DIR` loads an app's themes beside the package's.
- `mono`'s stacks name JetBrains Mono after Berkeley Mono, the mono face `src/fonts` bundles.
- The reference page shows one area per tab (Core, Chrome, Reading, Story, Console), each linkable
  as `#/<area>`; `./shots.sh` captures a file per tab.
- The reference page carries its script inline: opened from disk, a browser refused the linked
  module, and no tab switched.

## 1.5.0 - 2026-12-11

A consumer changes only its `tag`; nothing existing moved.

- A console `Readout` takes `lists`: things each on a line, with a link, a note, a value, a `choice`
  that posts when set and a `toggle`. A set of lamps by room is a list, not a run of tags.
- A `Readout` takes `prompt`: one line of text posted to the caller.
- `submit.js` in `ds.js`: a `[data-ds-submit]` select posts its form when set.

## 1.4.0 - 2026-12-11

A consumer changes only its `tag`; nothing existing moved.

- A console `Readout` acts: `href` links its title, a tag with an `action` posts there as a button,
  `pressed` makes it a toggle, and `actions` are buttons at its foot. A status board can switch what
  it shows without a fold of forms under it.
- `Tag` takes `formaction`.

## 1.3.0 - 2026-12-09

A consumer changes only its `tag`; nothing existing moved.

- The `console` template and its component area: a dense operator's page of readouts, one form of
  knobs and folds, from a JSON document. A consumer's server renders it per request and takes the
  forms' native posts; no client code of its own.
- `refresh.js` in `ds.js`: a `Refresh` region is reread from the page's own URL on a timer, so a
  server-rendered page stays live without hydration.
- `Input`, `Textarea` and `Check` in core, and `Tag` takes `submit`.
- `MONO`, an embedded typeface of JetBrains Mono alone, 70 KB.

## 1.2.4 - 2026-12-06

A consumer changes only its `tag`.

- A `####` heading in an explainer is a lead: label type over the block it names, in the text's
  colour.
- A quote is secondary to the prose beside it: smaller, muted, its lead too, and its list drops the
  bullets, since the rule already sets it off.

## 1.2.3 - 2026-12-06

A consumer changes only its `tag`.

- An explainer's quote rule is a hairline in the line colour, as between sections: the accent rule
  at double width outweighed the text beside it.

## 1.2.2 - 2026-12-06

A consumer changes only its `tag`.

- A Markdown quote in an explainer is set off by an accent rule at its start, with no browser
  indent: it rendered as a bare `<blockquote>`, which a consumer's every-element check flagged.

## 1.2.1 - 2026-12-06

A consumer changes only its `tag`.

- The search's magnifier draws its lens by a `ds-` class: a consumer's check that every element
  wears the system flagged its bare shapes.

## 1.2.0 - 2026-12-06

A consumer changes its `tag`; an explainer not in English sets `words.search`, `words.searchHint`,
`words.searchNone` and `words.searchMore`.

- An explainer searches itself: a magnifier in the masthead, `/` or Ctrl+K opens a field in the
  dialog, hits grouped glossary, overview, tabs, asides, three each before a more-button
  (`searchHits`), the match marked on one line. Typos forgiven from four letters.
- `parts.json` carries `search`; `reading-parts` draws the button beside the glossary's.
- The dialog opens an entry on a `ds-open` event and tells the document with `ds-dialog-open`.

## 1.1.4 - 2026-12-06

A consumer changes only its `tag`.

- A heading that opens an aside's text in the dialog has no rule over it: the bar's line sat right
  above.

## 1.1.3 - 2026-12-06

A consumer changes only its `tag`.

- A `nested` tab strip is a row of chips on the sheet's gutter, the open one filled, instead of a
  second ruled strip that read as more of the first.
- A tab's numeral sits a step from its label and two from the hairline, and the open tab's rule runs
  under the words. On a phone a column's labels share a left edge whatever the numeral's width.
- A table has no line over its head, nor over its first row on a phone: under a dialog's bar it was
  a second separator.
- A two-column table on a phone sets name and value on one line, without the head's label.

## 1.1.2 - 2026-12-06

A consumer takes `::cols::` out of its asides, then changes its `tag`.

- An aside is one column: `::cols::` in a page of `asides` fails the build.

## 1.1.1 - 2026-12-06

A consumer changes only its `tag`.

- The page behind an open dialog no longer scrolls: the root's overflow is hidden while it is open.

## 1.1.0 - 2026-12-06

A consumer changes only its `tag`; an explainer not in English sets `words.overview`, `words.aside`
and `words.expand` when it uses what they name. A host drawing `parts.json` itself reads
`pages[].under` and `glossary`, or shows every page as a first-level tab without them.

- An explainer's tabs take a second level: `under` puts pages in a strip inside another page's tab.
  `Tabs` takes `nested`; tabs.js opens a `[data-ds-tab-group]` as a first-level panel.
- `asides` are pages no tab shows. `::aside <id>::` draws the page's first paragraph and a button
  that opens the rest in the dialog; `glossary` names one the header opens whole. New: `Aside`,
  `Section`'s `bare`, `DialogEntry`'s `page`, an entry as a centred reading column the height of the
  screen.
- A table in a section's flow stops at the section's measure instead of running the sheet's width.
- The dialog closes with a cross, named by `close` for a screen reader.
- A phone's Back closes the open dialog instead of leaving the page: opening adds a history entry,
  closing takes it back. A link inside the dialog to a place on the page closes it first.
- `scripts/vendor-ds.sh` clones a tag from the checkout up the tree when that holds it, GitHub
  otherwise: a release is usable on this machine unpushed. A consumer pinning an unpushed tag takes
  the new script.

## 1.0.3 - 2026-12-06

A consumer changes only its `tag`; an explainer not in English sets `words.note`, and a theme of a
consumer's own adds a `[voice.<scheme>]` per scheme.

- A link's note sits behind a Hint mark after the link, not on the link's hover, so a phone reads it
  and a tap on the link still follows it. `Link` takes `tail` and `label`.
- A demo's stack nests: `ds-demo__group` is a framed block named by its `<b>`, the rows of the stack
  inside it dashed; `DemoStack` takes a row with `rows`.
- A demo's row or group takes a voice, `is-voice-1` to `is-voice-4` (`voice` on `DemoStack`): a
  light tint of ground and border per speaker. A theme names the four hues per scheme in
  `[voice.<scheme>]`; the build mixes them into `--ds-voice-<n>-ground` and `-line`.
- A click on a Hint mark closes its card when open, hover's included; it pins only a closed one.

## 1.0.2 - 2026-11-24

A consumer changes only its `tag`.

- An explainer's `http(s)` link takes a Markdown title as a note: hovering shows it under the site's
  name, at most 420 characters; docs/reading.md says what a note should say. `Link` takes it as
  `note`.
- A reading section's bulleted list sets its bullet two spaces in, with wrapped lines hanging under
  the text, its items at the prose's leading, right under the paragraph introducing it.

## 1.0.1 - 2026-11-23

A consumer changes only its `tag`.

- An explainer's `http(s)` link renders as `Link`, underlined in the text's colour, not the
  browser's blue.

## 1.0.0 - 2026-11-09

One npm package, `@partwright/design-system`, replacing the Python one and absorbing hang and
explainer-kit. To move to it, a consumer:

- copies `scripts/vendor-ds.sh` into its `scripts/`, sets `tag = "v1.0.0"` in its `ds.toml` and runs
  the script before its build; it calls `node vendor/design-system/bin/ds.js` from then on;
- replaces `uv run ds-lint` with `ds lint <dirs>` and `ds-build` with `ds build`, and drops the
  Python package from its `pyproject.toml`;
- deletes its own CSS, `<style>` blocks, `ds-` classes and `--ds-` properties, listing a generated
  `fonts.css` under `allow` and an explainer's demo script under `demos` in `ds.toml`;
- reads `.ds-muted`/`.ds-faint` as `Text`'s tones and the hint as `ds-hint`, `ds-hint__mark`,
  `ds-hint__card`, if it styled them;
- as a hang consumer, renders with `ds render story` (two moods with `--moods`) and reads the layout
  table from `vendor/layouts.json` rather than a copy; story option `head` is `storyHead`;
- as an explainer, turns `explainer.py` into `explainer.js` (camelCase fields), renders with `ds
  render reading`, and moves a demo's own rules to the one sheet named as `demoStyles`;
- writes a glossary as a bare `dl` rather than `<dl class="ds-spec">`;
- escapes a literal backtick, asterisk or bracket in a Chrome standfirst or an explainer's `lede`,
  which are inline Markdown now.

- Tokens ported to `src/tokens/` with the same validation, messages and CSS byte for byte;
  `tests/golden/` holds the Python output and the test fails on the first differing byte.
- The highlighter ported to `src/highlight/highlight.js`, its self-test as vitest cases.
- Components are Svelte 5 files rendered on the server, one folder each with a scoped style and a
  JSDoc type on `$props()`. `core.css` is gone: its classes are the `core` components, and
  `.ds-muted`/`.ds-faint` became `Text`'s tones, `.ds-hint-anchor`/`.ds-hint-card` Hint's parts
  (`ds-hint`, `ds-hint__mark`, `ds-hint__card`, keyed on `data-ds-hint`).
- One renderer, `render(template, doc, options)` in `dist/ssr/render.js`, drives `ds render`, the
  reference page and a consumer's build; `ds.css` and `ds.js` come from one Vite build.
- `ds lint` is the consumer rule: no `.css`, no `<style`, no `ds-` class, no `--ds-` property in a
  consumer's sources; `ds.toml` lists the one generated stylesheet allowed.
- stylelint over every component: no colour literal, no face or size without a token, no shadow, no
  gradient, no dotted border, no `px` outside breakpoints and `outline-offset`.
- The gate runs on node 22; python is gone.
- explainer-kit's renderer ported: `ds render reading <explainer.js>` builds one offline page from
  Markdown, demos, files, trees, diagrams and code links; `--parts` writes the sections for a host
  page. The Test template is gone.
- hang's renderer ported: `ds render story <story.toml>` lays out a TOML story, standalone, as a
  fragment, in the site's Chrome, or as two moods on one page; a `log` layout, picture `kind`s, a
  height-fit row and a picture viewer stepping through named groups, comic panels included when
  their page names one. `ds layouts` prints the layout table.
- The homepage's pages as templates: `chrome` around any fragment, `index`, `door`, `shelf`;
  `reading-parts` wraps an explainer's parts in the same Chrome.
- One Markdown pipeline: a story's prose and an explainer's run on `src/markdown/`, a quantity drawn
  by `Quantity`, a term link keeping its markup and closing punctuation.
- An explainer's `demoStyles` sheet ships after `ds.css`, in the page and in `parts.json`.
- `--favicon` and `--description` on every full page; the standalone explainer carries an empty icon
  so it asks no server for one.
- `prepare` (`npm run build:ssr`) builds `ds.css` and `ds.js`, then the renderer.
- What the consumers asked for: a `ds-demo__title` part and `::demo <name> ruled::`; `ds lint` runs
  the style rules over the sheets `ds.toml` allows, failing a `ds-` selector or a `--ds-`
  declaration but the face tokens (stylelint is now a runtime dependency);
  `vitest.consumer.config.js` for a consumer's own tests; `render()`'s `links` (theme, fonts, css
  and js as URLs or stored by the caller) and `head`; the scheme module inline in every full page's
  head; Chrome's `facts` and `place`, a story in the Chrome handing it its facts; `keys` exported
  from `ds.js`; italic cuts in the inlined faces.
- Story's `head` option is `storyHead`, since `render()`'s `head` is the extra tags.
- `ds render` takes `--lang`, `--inline-fonts`, and for a story `--base DIR` and `--linked`; an
  invalid story prints its problems and exits 1.
- The cover is fitted under its 70vh cap, not cropped; the viewer's bar keeps one height; a run like
  `76 × 80 × 5.1 mm` is one quantity.
- Prose draws a bare `dl` as a spec sheet, by Spec's own rules; `caption-style = "viewer"` keeps a
  picture's caption for the viewer alone; the Chrome's standfirst, and so an explainer's lede in
  `reading-parts`, renders inline Markdown; tabs take a step of padding either side, so an
  explainer's seven fit one row at 1280.
- `scripts/vendor-ds.sh` ships here: a `tag` in `ds.toml` pins a cached clone, `--copy` copies the
  whole checkout (the old list missed `stylelint.config.js`, so a copied `ds` failed), and
  `vendor/layouts.json` is written for every consumer.

## Current state - 2026-09-28

A themeable CSS vocabulary for the web projects, generated from TOML, with a gate that checks both
the themes and the projects built on them.

- Sixteen colour roles, six syntax roles, a closed type scale and a spacing step, declared per theme
  in one TOML file and converted to `--ds-*` custom properties.
- Two themes, each a day/night pair: `mono`, the house monotone style, and `catppuccin`, mapped from
  the published Latte and Mocha flavours.
- A theme may declare extra schemes beside its pair, chosen only by name through `data-ds-scheme`.
  `mono` has two, `white` and `black`: pure paper and pure ink with the warmth taken out.
  Since 0.1.4; a consumer changes nothing unless it wants to offer them.
- Contrast is computed from the palette and the build fails below the floor, naming the pair and the
  ratio.
- About twenty classes covering the sheet, the inverted band, full-bleed panel rows, the
  label-column index, spec rows, tags, links and prose.
- Dotted lines are drawn from a `dot` and a `dot-pitch` token rather than from `border-style`, so a
  dotted rule reads as dots at a hairline and a dotted frame wears one dot size on all four sides.
- `.ds-field` and `.ds-field__label`: a control and its name in the tertiary colour, one label.
- `.ds-hint`, `.ds-hint-card`, `.ds-hint-anchor` and `ds-hint.js`: a muted circled (?) by a word;
  hover or click on a desktop, a tap on a phone, the card beside the mark.
- A tag that is a link or a button inverts under the pointer; a plain status tag does not react.
- The pointer is a hand over every control - link, button, select, summary, a label for a field -
  and over nothing else. `.ds-card`, and every panel, shows the arrow even over its text; a link
  inside one still shows the hand.
- `.ds-select` is the system's dropdown. Where the browser supports `appearance: base-select` the
  open list is drawn by the system - the page's ground, a hairline, the radius, the accent under the
  pointer - and elsewhere it stays the native list. It is still a select, so the keyboard and a
  phone's picker work unchanged. It keeps the height of the row it sits in: the browser's 24px
  touch-target floor is lifted, since 0.1.5.
- A reference page showing every class in every state, with a theme and scheme picker; the gate
  fails a class the page does not draw.
- `./shots.sh` captures the reference page per theme and scheme into `screenshots/`, committed so
  they can be linked to.
- A Python package with no dependencies, released by tag and taken as a pinned git dependency. It
  ships `ds-build`, `ds-lint` and `ds-highlight`, and `design_system.CORE` for a consumer's tests.
- `ds-lint DIR` lints any project for colour literals, off-scale sizes, unknown tokens and
  component-local style blocks. The `font-family` inside an `@font-face` rule passes: it declares a
  face rather than choosing one.
- Every shape holds at a phone's width: the panel row becomes a column and its seams turn with it,
  the index and the spec sheet drop their label column below 34rem, and a code well scrolls inside
  its own box instead of widening the page.
- `design_system.highlight` tokenizes Python, JavaScript, shell, CSS, HTML, TOML and Go at build
  time; the homepage's notes are highlighted by it. CSS and HTML are scanned by position, not by
  keyword: selectors and tags are keywords, properties and attributes names, and a `<style>` or
  `<script>` in HTML is highlighted as its own language. Since 0.1.6.
- Its own repository. The homepage and hang are built on it. Not yet: no print stylesheet, no motion
  tokens.
