# Components

One line per component: what it is for and the decision that shapes it. Props are the JSDoc type on
its `$props()`; the reference page draws every variant. A component that needs another's look
composes it rather than copying its rules.

## core

- `Sheet` — the one column with its gutter; `as` names the element.
- `Bleed` — escapes the sheet to the viewport's edges, gutter kept.
- `Band` — the inverted strip, dark in both schemes; `bleed` takes it to the edges.
- `Rule` — a solid hairline that divides; `dotted` for a relation or something unsettled.
- `Provisional` — one dotted frame around a pending or inferred block, never one per row.
- `Connector` — two things on one line joined by a dotted leader; `from` and `to` snippets.
- `Panels` — a row of blocks cut by hairlines; `bleed` takes it to the edges.
- `Panel` — one block, content pinned to the bottom; `fill` accent or surface, `href` makes it act.
- `Card` — any block laid out as one object: the arrow over its text.
- `Index` — a fixed label column beside its content; stacks below 34rem.
- `Wall` — the wall-sized heading, tracked and led tight.
- `Title` — the heading size; `as` names the level.
- `Label` — the one small uppercase run; `loud` takes the ink of what it sits on, and so does an
  unclassed link in it.
- `Text` — quieter ink, `muted`; there is no fainter text, since `faint` is a mark and not read.
- `Input`, `Textarea`, `Check` — the native field, text area and checkbox in the system's line and
  face; every other attribute passes through. `aria-invalid="true"` draws the border in the danger
  ink, as on `Select`. Focused, a field's edge is the ink, or the danger ink, twice as thick and
  inwards; the rule is in `reset.css`, so a demo's bare input has it too. `Tag` with `submit` is a
  form's button.
- `Progress` — a native `progress` under its `label`: a `value` of `max` reads its share out beside
  the label; no `value` is indeterminate, an accent block crossing the track, dotted under reduced
  motion (unsettled, in the style's grammar).
- `Prose` — the reading column: measure, flow, h3, lists, quotes, tables, unclassed links, a bare
  `dl` drawn by `Spec`'s rules, and a `details` folded under a muted `summary` as an aside; a long
  word breaks rather than leaving a phone's screen.
- `Quantity` — a number with its unit a step back in the ink ladder, so a paragraph of measurements
  still reads as words; the Markdown pipeline wraps every run it finds in prose, `76 × 80 × 5.1 mm`
  as one.
- `Spec` — field and value rows, from `rows` or `dt`/`dd` children; stacks below 34rem. Its rules
  are global so a classless `dl` in `Prose` wears them. A digest breaks anywhere rather than
  widening the value column.
- `Field` — a control and the word naming it, as one label; `error` puts what is wrong under the
  control in the danger ink, the label too, so the refusal is words and not only a colour.
- `Hint` — a word with a (?) mark opening a definition card; `client/hint.js` runs it. `word` is
  inline HTML, so a term keeps its emphasis, and `tail` holds the closing punctuation on the mark's
  line.
- `Tag` — a status as a small square and its word, no border; `tone` ok, busy (work under way), warn
  or danger, none for neutral. The square's fill says which without colour, and only warn and danger
  stand on a block ([themes.md](themes.md#state-tints)). It reports a state: a category or a version
  is a `Text` or a `Label`. With `href`, `button` or `submit` it acts and is a bordered word
  instead, with no square: it inverts, and `aria-busy` it stops acting and counts dots (`submit.js`
  marks the button that posted). Its colour is its role: `primary` the one ink fill of a screen, no
  tone a raised ground, `danger` what destroys. `aria-pressed` or `aria-current` makes it a choice:
  no ground, and the chosen one bold with a bar, the bold a stroke so nothing moves. Other
  attributes (`download`, `aria-pressed`) reach the element. Its rules are global, so a demo's
  runtime chips (`ds-demo__chips > button`) wear them.
- `Link` — underlined, inherits colour, the accent under the pointer.
- `Select` — a native select in the system's face and hairline; base-select draws its list.
- `Code` — inline or `block`; `text` highlighted by `language`, `tokens` already highlighted
  (highlight.js and Prism names map to the six roles), or `children` for lines drawn by the caller.
  A block keeps its lines and scrolls; `wrap` folds them. A demo's `ds-demo__readout` takes the
  block's face.

## chrome

- `Page` — the wall and the sheet on it with the paper grain; `fixed` holds it to one screen above
  720px, where a tab strip picks the section instead of the page scrolling.
- `Marks` — crossed hairlines outside the sheet's corners; hidden on a phone.
- `Masthead` — the band at the top: three slots (`start`, `middle`, `end`), each a loud `Label` and
  held when empty so the centre stays centred; a link in one is underlined and inverts; the middle
  goes below 720px.
- `Plate` — the same three slots at the foot of the sheet, muted, pinned to the bottom.
- `Opening` — wordmark beside standfirst and colophon; `title` for a page's sentence-long title,
  `held` to stand it on `--ds-title-row` so the band below holds still across tabs.
- `CountBand` — the caption over a tab strip, two `Label`s; `place` leaves its right end to the tabs
  script.
- `Tabs` — the one tab strip: roman numerals, links to `#/<id>`, `aria-current` on the open tab,
  bold with a bar; `src/client/tabs.js` shows the panel whose id is the tab's and keeps the hash in
  step. `nested` is a second level inside a `[data-ds-tab-group]`, the panel a first-level tab opens
  when its id is a page in the group. It draws `Tag` chips, the open one bold with a bar: two ruled
  strips stacked read as one list, and PatternFly, Carbon and Primer all change the second level's
  kind or size.
- `SchemeSwitch` — a `Select` of colour schemes from the document, the first the default;
  `src/client/scheme.js` stores the choice under `ds-scheme`.
- `Door` — the wall without its sheet: a word and a label; `overlay` is the index's double-Escape
  joke, shown by `src/client/door.js`.
- `Labels` — the ruled grid of wall labels: fixed `--ds-label-row` rows, one hairline per row.
- `LabelCard` — one wall label: linked name, underlined though the whole label is the target,
  archived tag, medium, a line with `*emphasis*`.
- `Rooms`, `Room` — the index's galleries in one grid cell, a blurb over each room's labels; a
  hidden room keeps its height so the wall holds still across tabs, and goes on a phone.

## reading

- `Section` — a page of an explainer: `id`, `title`, `overview` numbers its h3s and sets the title
  at display size, `lede` (inline HTML) as `ds-section__lede`, `top` h1 or h2, `measure` wide
  (100ch) or theme. `hidden` holds a tab's panel back before the first paint; a hidden neighbour
  drops the seam between visible ones.
- `Cols` — `columns`, snippets side by side from 60rem, stacked below; more-links sink to a column's
  foot.
- `Demo` — the `data-demo` mount point (`name`, `ruled`); styles the shared `ds-demo__*` controls a
  demo script puts on its own elements (chips look like `Tag`, the readout like a `Code` block,
  `ds-demo__title` like a `Label`); `::demo <name> ruled::` asks for `ruled`. `DemoTitle`,
  `DemoNote`, `DemoChips`, `DemoSlider`, `DemoSwitch`, `DemoBars`, `DemoStack`, `DemoReadout`,
  `DemoMatrix` draw that markup on the server.
- `MoreLinks` — `links` to other pages, sharing a row.
- `Minutes` — reading time as a label: `minutes`, `words` with `{n}`.
- `Table` — `head` (text), `rows` (inline HTML), `labels` last or all; stacks below 40rem with each
  cell's head as `data-label`; two columns set name and value on one line, unlabelled. Lines divide
  rows, none sits over the head. `compact` for a file's rows in a dialog or tree preview.
- `Figure` — an image with an optional caption; `svg` takes the column's width.
- `Figures` — a paragraph of figures; `row` stacks them below 40rem.
- `LiveFrame` — an HTML snippet in a sandboxed frame beside its numbered source; `live.js` fills it
  with the page's sheets, mirrors `data-ds-scheme` and fits its height.
- `Dialog` — the one shared dialog, a bar with title and a cross; `DialogEntry` children hold what
  each opener shows, a `page` one as a centred column of the section's measure, the screen's height.
  `dialog.js` opens `[data-ds-open]`, marks `data-ds-line`, and adds a history entry so a phone's
  Back closes it. The page behind holds still while it is open.
- `Aside` — a summary paragraph and a button opening the rest as a page dialog entry; `Section`'s
  `bare` sets that entry's prose.
- `Tree` — a hand-written folder tree with guides, states and a preview pane; a row with a `why`
  (inline HTML) or a `sample` previews, `title` replaces its name there; `tree.js` selects rows by
  click or focus.
- `Diagram` — a checked SVG inlined, painted by the `ds-diagram__*` classes; scales down to
  `minScale`, then scrolls.
- `FileChip` — a name that opens its dialog entry; `code: false` for a link in prose.
- `SourceView` — numbered highlighted lines, `target` marked; `defLink()` writes a code link
  (`ds-def`). `plain` drops the numbers, `wrap` folds long lines; drawn in a `Code` block.
- `Download` — a `Tag` link saving `text` as `name`, above the text in full in a wrapping `Code`
  block.
- `Search` — the masthead's magnifier and the `ds-search` dialog entry `search.js` fills; the
  reading templates draw it ([reading.md](reading.md#search)).

## console

An operator's page: what a system reports, then what can be set, then the rest folded away. Dense by
design, one typeface, no prose column. Forms post natively and the server answers with the page.

- `Deck` — the page's column of blocks.
- `Board` — readouts side by side, as many as fit at 15rem each, cut by hairlines.
- `Readout` — one subsystem: `title`, a `state` verdict, `rows` of `[field, value, tone?]` and
  `tags` for a set of like things; tones `ok`, `warn`, `danger`, and `busy` for a `state` or a tag;
  a value's is a `Tag` without its block, the `state` being the loud one. `href` links the title to
  the subsystem's own page. A tag with an `action` is a button posting there, and with `pressed` a
  toggle. `actions` are buttons at the readout's foot, where they line up across a row. One click,
  no confirmation: an action that costs something belongs in a fold's form with a `note`. `lists`
  are things each on its own line, under an optional title: a name that may link, a `note` under it,
  a `value`, and the line's own controls, a `choice` (a select that posts when set, `submit.js`) and
  a `toggle`. Each line with a control is its own form, since a select has no `formaction`. A list's
  `pager` is a strip of links under it, worded and addressed by the consumer, so a new paging scheme
  needs no release here; a link without `href` is plain text, `current` the page shown. `prompt` is
  one line of text and its button.
- `Knob` — one setting as a row: name, control, `hint` under it; `kind` text, number, area, switch
  or choice. Text and area stack under the name, and the name keeps 40% of the row beside a long
  choice. `error` marks the control `aria-invalid` and says what is wrong in the danger ink.
- `Knobs` — a `post` form of knob groups in columns, a `wide` group across them, the submit `Tag`
  and a `note` beside it. `primary` fills that button: a console's `knobs`, not a fold's form.
  Posting, `submit.js` marks the form and its button `aria-busy`; a page back from the back-forward
  cache drops the mark.
- `Fold` — a `details` under a label; `id` lets a link open to it. `note` sits muted beside the
  title; `raw` adds a button at the row's end that shows that record, as JSON, in place of the body
  (`fold.js`). `nested` is a part of a record: a small row, no hairline, its body indented under the
  parent's marker, so a turn's dozen parts fit a screen shut. In a document, a fold's or a dialog's
  `{ kind: 'fold' }` block, any depth.
- `dialogs` — records opened over the page in the shared dialog, 50 sizes wide (800 px at the
  themes' base) and the screen's height; the one with `open` shows as the page loads, so an address
  can name a record. A consumer's script opens another with a `ds-open` event: the dialog is on
  every console page, empty without `dialogs`, so it can append an entry it fetched.
- `Refresh` — a region `refresh.js` rereads: every `every` seconds it fetches the page's own URL and
  swaps each region for its same-named one, skipping a region that holds the focus and a hidden tab;
  a fetch slower than 400 ms marks the regions `aria-busy`, an accent block crossing their top edge,
  and a failed one dims them until the next good one.

## story

From hang. A page's words arrive as HTML the Markdown pipeline rendered;
[`src/story/model.js`](../src/story/model.js) decides what a valid document is and
[`src/story/layout.js`](../src/story/layout.js) holds the numbering, ratios and trims.

- `StoryHead` — title at wall size, date, standfirst and facts; held to 14ch so it reads as a
  poster.
- `StoryPage` — the section every layout is: hairline cut, number in the label column, one column
  below 34rem with the media first.
- `Cover` — the opening picture across the label column, capped at 70vh so the title shares the
  first screen, sized by its own shape under that cap rather than cropped, so a lead photo shows
  whole.
- `TextPage` — prose alone at reading measure.
- `Single` — one picture across the column, prose under it.
- `Split` — picture beside prose on `side`; stacks picture first on a phone.
- `Strip` — two to four panels sharing one aspect so they read as a row; folds to two across.
- `Pair` — two prose columns under one heading; `more` lines sit at each column's foot so they
  align.
- `TreePage` — reading's `Tree` under a page's prose, named by the page's anchor.
- `ComicRow` — three-cell row, boxes first top left and last bottom right; below 60rem of its own
  width one beat per line, long boxes straddling the picture, silent panels half width. A panel with
  a `gallery` opens the viewer from behind its boxes.
- `Media` — a picture or inlined drawing with an optional inset and caption; a ratio crops, never
  stretches. `kind` photo, drawing (negative in the dark, hues turned back) or shot (on `--ds-mat`);
  with `gallery` the picture is an `Opener`, `full` its large copy, and `captionStyle` viewer hides
  the caption for the viewer alone.
- `Opener` — the picture that opens the viewer: a faceless button carrying the group, the large
  file, the kind and the caption style; `fill` lays it behind a comic panel's boxes.
- `Gallery` — the page's one picture viewer: steps a group only, wraps, arrow keys; the caption is
  clamped to three lines in a box of three, on its own row on a phone, so the steppers never move;
  `parts` orders the bar or drops a part, a snippet replaces one; `client/gallery.js` finds parts by
  `data-ds-gallery-<part>`. `still` draws it in place.
- `PictureRow` — pictures in a row: `aspect` crops them to one ratio and folds to two on a phone;
  `height` keeps each shape at one capped height and never wraps.
- `Log` — a build-log entry: the version held in StoryPage's sticky `rail`, a range's first small,
  `pending` muted; its pictures a `PictureRow` at one height.
- `Mood` — one of a story's two moods, shown only while a scheme of its side is in effect, by the
  build's `--ds-light-only` / `--ds-dark-only`.
- `CoverCard` — a shelf's work: its cover in an ink frame, a cover and title per mood.
- `SwatchStrip` — a work's own palette as chips, colours from its data.
- `Drawing` — an inlined SVG whose `ds-drawing__line`, `__hidden`, `__dim` layers take the tokens.
- `Inset` — the real thing in a picture's corner, opened full size by `popover`, no script.

## reference

- `Swatches`, `Swatch` — the palette grid, one chip per colour role.
- `Specimens` — the reference page's stack of sections.
- `Specimen` — one line of the type scale at a `size`.
- `SearchHits` — what `search.js` draws, drawn once so the reference wears every part.
- `Group` — a tab's components that belong together under one heading; its `id` is a link target,
  `#/core-status` opening the tab and scrolling to it.
- `Lengths` — one specimen drawn short, expected and long, from `reference/fixtures/copy.js`, the
  one file of sample copy: a long value carries an unbroken URL or digest.
- `Play` — a specimen with a button that runs its state change (`check`, `select`, `fold`, `tabs`,
  `stale`, `busy`, `progress`); `reference/play.js` does the running, slower and stepped under
  reduced motion.
- `Viewport` — the width switch's frame: the reference again in an iframe 360 or 800 wide, since a
  media query answers to the viewport and a frame is one; a narrower wrapper fires none.
