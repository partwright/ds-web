# Reading

The `reading` template turns an explainer, Markdown pages plus vanilla JS demos, into one
self-contained HTML file: theme, fonts, demos, the files its pages open and the definitions its
snippets link to, all inlined, one page at a time under a tab bar with a scheme switch. It opens
from a message attachment, offline, at 390 px. A port of explainer-kit: the Python renderer became
[`src/markdown/`](../src/markdown), its page the components in `reading/`.

## Pipeline

1. `bin/ds.js` imports the definition, a `.js` module whose default export is an `Explainer`
   ([`src/types.js`](../src/types.js) has every field and default), with `globalThis.dsArgs` set to
   the words after `--`, so an explainer with build-time inputs needs no CLI of its own.
2. [`define.js`](../src/markdown/define.js) fills in the defaults and makes every path absolute.
3. [`pipeline.js`](../src/markdown/pipeline.js) parses each page with markdown-it plus the marker
   and cols rules, and turns the tokens into a `Block` tree: plain data, every leaf either escaped
   text or HTML a component already drew. Every content error is a `ContentError` naming the page;
   the CLI prints it without a stack.
4. [`Reading.svelte`](../src/templates/Reading/Reading.svelte) draws the tree with the reading
   components; `render()` adds the theme, the faces (`inlineFonts`), `ds.css`, the demos' sheet
   (`demoStyles`) after it, and one module that imports `ds.js` from a data URL, then runs the demos
   and `mountDemos(DEMOS)`. The page carries an empty icon, so opened from a server it asks for no
   `/favicon.ico`; `--favicon` replaces it.

The definition is plain JS: [`src/markdown/index.js`](../src/markdown/index.js) exports what it
imports (`codeIndex`, `PYTHON`, `KOTLIN`, `INTER`, `WORDS`, `ContentError`) and never Svelte, so
Node loads it before any build.

## Run

```
node bin/ds.js render reading <explainer.js> --out DIR [--parts FILE] [--theme NAME] [-- args...]
```

`--parts` also writes the sections as JSON for a host page with its own shell: `title`, `lede`
(inline Markdown as written, which the Chrome renders), `shell`, `pages` (id, label, rendered
section, `under` on a second-level page), `glossary` (the entry's id and label, when there is one),
`css` (`ds.css`, then `demoStyles`), `js` (the demos and the mount call) and `data`. Both outputs
are built before either is written. The `reading-parts` template wraps such a file back into a page
in the site's Chrome: the document is the parts plus an optional `chrome` (kind, site, count,
neighbours, schemes), the title and standfirst defaulting to the parts' own, the tab strip across
the sheet as on the standalone page, and the parts' `css` as the page's sheet.

## Dialect

A marker owns its line, so it never joins a paragraph; an unknown one, one naming a missing demo,
page, tree or diagram, or a flag word after any marker but a demo, fails the build.

| Marker                         | Renders                                                      |
|--------------------------------|--------------------------------------------------------------|
| `::cols::` `::col::` `::end::` | two halves, stacked below 60rem; a third half fails          |
| `::demo <name>::`              | the element `DEMOS[name]` draws into                         |
| `::demo <name> ruled::`        | the same, set off by a rule as a section of the sheet        |
| `::more <page>::`              | a link opening that page's tab; adjacent ones share a row    |
| `::aside <page>::`             | that aside's first paragraph and a button opening the rest   |
| `::tree <name>::`              | `trees[name]`, a hand-written folder tree with previews      |
| `::diagram <name>::`           | `diagrams[name]`, an SVG inlined and themed                  |
| `::minutes::`                  | the page's reading time, `words.minutes` at `wordsPerMinute` |
| `::<own>::`, `::<own> <arg>::` | `markers[own](arg)`: Markdown, or `{component, props}`       |

- **Second level**: `under: { agents: ['claude'] }` moves the `claude` tab into a strip inside the
  `agents` tab, whose own page is that strip's first tab, `words.overview`. Every id stays in
  `pages`, in reading order; `#/claude` opens both levels. Two levels, no more.
- **Asides**: a page in `asides` has no tab. `::aside <id>::` draws its first paragraph after
  `words.aside` and a `words.expand` button; the rest opens in the dialog as a centred column of the
  page's measure, the height of the screen. For what only some readers want: the summary must be
  enough to read on without it. An aside takes the whole dialect but demos and asides (the dialog
  shows a clone no script sees) and `::cols::` (the dialog is one column, read down), is opened from
  one place, and links only to tabs. `glossary` names an aside the header's button opens whole, from
  any tab, so a reader looks a word up and returns to the same line.
- **Terms**: `[tokens](#term:token)`, or `[token](#term:)` when the text is the term, puts a Hint
  mark after the text's last word. The link text keeps its markup, and closing punctuation after the
  link stays on the mark's line. Case is ignored, an unknown term fails.
- **Quantities**: a number and its unit in prose (`3 mm`, `220W`, `12%`) is drawn by `Quantity`,
  numbers joined by `×`, `x` or `–` before one unit (`76 × 80 × 5.1 mm`) as one run; digits inside a
  word (`mp3`, `H2D`) are not.
- **File chips**: a `` `name` `` that `files` lists opens it in the dialog, rendered by suffix:
  Markdown, CSV table, JSON, numbered source.
- **Source excerpts**: a relative link to a tracked file, with `#L6-L8`, `#L6` or no fragment, opens
  those lines numbered as in the file. Only what `git ls-files` tracks is read, git run from the
  file's own directory, so a tracked symlink and a checkout the outer repository ignores are
  refused: the published page would otherwise carry text the repository does not. `publicCheckouts`
  names the nested checkouts the owner publishes anyway. A link to another page's `<id>.md` opens
  that tab; `http(s)` is a plain `Link`.
- **Link notes**: `[GPT](https://openai.com/... "A take")` on an `http(s)` link puts a Hint mark
  after it, the note under the site's name: a term's mark and behaviour, so a phone reads it by a
  tap and the link itself still follows. `words.note` labels the mark. At most 420 characters; a
  longer one, or one on any other link, fails. A reference definition at the page's end, `[gpt]: URL
  "note"`, keeps prose lines short. What a note says:
  - **A take the text left out**, for the curious: the detail, number or twist the page had no room
    for. Not what the page behind the link is: the card already names the site, and "a Wikipedia
    article about X" on a link to it tells nothing.
  - **The counter-case** when the source complicates the text's claim, so the simplification stays
    honest one tap away.
  - **Facts the source backs**; a note is copy and its claims are checked like the text's.
- **Figures**: a paragraph of one image is a figure, of several a row stacking below 40rem; PNG,
  JPEG, WebP or SVG, inlined, the title as caption. An image among text stays inline.
- **Live HTML**: ```` ```html live ```` renders in a sandboxed frame without scripts beside its
  numbered source, themed by `frameStyles` and following the scheme switch.
- **Fences**: the highlighter's languages highlight; `kotlin` uses the code-link tokenizer; any
  other language is escaped plain code.
- **Tables**: below 40rem a row stacks as label and value, each header copied onto its cells; a
  two-column table sets its row on one line, "name — value", the header left out. `tables: 'last'`
  keeps every column but the last on one line; `'all'` wraps every column, for tables of prose. A
  table in a section's flow stops at the section's measure, flush left, so its cells are read at the
  prose's line length; one inside `::cols::` keeps its column.

## Search

The masthead's magnifier, `/` or Ctrl+K opens a field in the dialog.
[`search.js`](../src/client/search.js) reads the page on first open, so `reading-parts` gets it
without a build-time index: every innermost paragraph, list item, table row and heading, minus code,
demos and a hint's card. Hits come in groups in a fixed order, not by score: the glossary, the
overview, each tab in reading order, then each aside; within a group the best first, `searchHits`
(3) shown, the rest behind `words.searchMore`. A tab's hit closes the dialog and lands on its line,
outlined for a moment; an aside's or the glossary's opens that entry at the line.

Matching ([`find.js`](../src/client/find.js)) folds case and ё, wants every query word, and scores a
text word whole > start > the query running past its ending (`токенов` finds `токен`) > inside >
typo. A typo is optimal-string-alignment distance against the word's *start*, one edit from 4
letters, two from 9: whole-word Levenshtein charges a Russian inflection like a typo, so `токены`
and `токенов` would sit as far apart as two unrelated words.

## Code links

A name in a `python` or `kotlin` fence that the index's roots define exactly once opens that file at
that line; a name defined twice, a member after a dot and a keyword argument stay text, since each
would point at the wrong place as often as the right one. With `external` set, a capitalised name
that neither links nor is listed fails the build: a type is what a snippet names most, and its
rename is what silently breaks a link.

- **Python**: a statement scanner, not `ast`. It skips strings and bracketed continuations and
  counts module-level `def`, `async def`, `class`, `a = b =` chains and `name:` annotations. Tuple
  targets (`a, b = ...`) do not count, as in the kit.
- **Kotlin**: a lexer, not a parser. It skips comments (nested ones too), strings with templates,
  raw strings and chars; `class`, `interface`, `object` declare at any depth, `fun`, `val`, `var`,
  `typealias` only at depth 0, past type parameters and a receiver. No packages, so two files
  declaring one simple name both drop out; overloads drop out; a receiver holding a function type
  miscounts `>`.

## Diagrams

Hand-drawn SVG, checked at build: Graphviz is not on the gate's machines, and a box-and-grid spec
would be a layout engine of its own. The check fails a paint other than `none`, `currentColor` or
`context-*`, any `style` attribute (ink comes from classes, or the dark scheme gets black on black),
`<script>`, `<style>`, `<image>`, `<use>`, `<foreignObject>`, an `on*` handler, an `href` out of the
file, and a missing `viewBox`. The root's attributes are replaced, every id is prefixed with the
diagram's name, and each `d-*` class becomes the Diagram component's part, so a source file stays
the kit's.

| Source class                       | Draws                                                  |
|------------------------------------|--------------------------------------------------------|
| `d-box`, `d-box--strong`           | a module or participant; strong is the one it is about |
| `d-group`                          | a dashed frame around boxes                            |
| `d-edge`, `d-edge--soft`           | a dependency or call; soft is dashed and muted         |
| `d-lifeline`                       | a sequence diagram's lifeline                          |
| `d-head`                           | an arrowhead, inside a `<marker>`                      |
| `d-success`, `d-fail`, `d-neutral` | a tone on any mark; never the only signal              |
| `d-title`, `d-muted`, `d-mono`     | on `text`, which is prose ink at the small size        |

Draw at 560 to 720 wide on a grid of 8. It shrinks to `diagramMinScale` (0.75) of that, then scrolls
inside its figure; past about 520 units it scrolls on a phone, so prefer tall to wide.

## Faces

The themes name faces a static file cannot ship, so [`src/fonts/`](../src/fonts) holds Inter and
JetBrains Mono, Latin and Cyrillic subsets, upright and italic, inlined as base64 and pointed at by
the three `--ds-font-*` tokens. The italics double the faces to about 330 KB, the price of
`*emphasis*` in the face rather than a slanted upright. `typeface` takes another `Typeface`, or
`null` to ship none.
