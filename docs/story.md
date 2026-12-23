# The story format

A story is a TOML file: a title, a few lines about the whole, and an ordered list of pages, each
naming a layout and carrying prose, pictures or both.
[`examples/story/story.toml`](../examples/story/story.toml) is the specimen, every layout and field
once with a comment saying what it is for, and [`src/story/model.js`](../src/story/model.js) is the
one file that decides what is valid. This page says why the format has its shape and how a caller
wires it; it repeats neither file. The format is hang's, moved here so the comic, the build logs and
the notes render through one system.

## Structure is data, prose is Markdown

Where a picture sits against the words and where the page breaks is a closed set of choices a
renderer acts on and a validator checks, so it is TOML. What the words say is CommonMark plus tables
and `~~struck~~`; a single tilde stays a tilde, so "~50 ms" survives. It runs through
[`src/markdown/prose.js`](../src/markdown/prose.js), the explainer pipeline's module, so code is
drawn by `Code` and a number with its unit by `Quantity`, as in an explainer. Directives inside one
long Markdown file were the alternative: structure inside prose, unchecked until the page renders
wrong. A document as data fails at parse time, naming every problem at once.

## Layouts are a closed set

"A strip of three" says what the page is without seeing it; an open grid describes anything, which
is nothing, and makes the author solve the phone width on every page. Each layout carries its own
phone behaviour: a split stacks picture first, a strip folds to two across, a rail moves above its
entry. A new layout is a name, a media range, a rule per width, a page in the specimen and a
component in `src/components/story/`; the tests fail until all five exist.

- **comic**: a three-cell grid each panel spans one to three cells of, words in boxes inside the
  panel, silent panels allowed (Watchmen's rules). Boxes are grid items over a cropped picture, so a
  panel grows to fit its words and no width makes boxes meet. Below 60rem, measured on the row, one
  beat per line and a long box straddles the picture's edge; a box of 120 characters or fewer stays
  in its corner. The template counts those characters from the Markdown source, not the markup.
- **pair**: two columns under one heading, each with an optional `more` line at its foot; both
  stretch to the taller, so the links line up. No `text`: a section is full width or two halves.
- **tree**: hand-written rows of the files a pipeline reads and writes beside a preview of the
  selected one, so it shows the contract, not one run's leftovers. Samples are trimmed again: 4 CSV
  rows, cells at 22 characters, 12 lines otherwise; at most 24 rows. Selection is a click or Tab,
  never a hover, because the pointer crosses other rows on the way to a preview's link.
- **log**: a build-log entry. The version and date sit in a sticky rail while the entry scrolls,
  static on a phone. `version` is a whole number or `"N-M"` for versions collapsed into one entry,
  which the rail shows as the first small beside the last; `pending = true` greys an entry not built
  yet. Pictures share one height and keep their own shapes, so every picture needs an aspect.

## Pictures

- **Aspect is data.** `"W:H"` on a page or one picture: a row reads as a row only at one height, and
  the browser reserves the box before the file arrives. Ratios are the only inline style the markup
  carries, because a class per ratio is a stylesheet that grows with the archive.
- **Fit.** A strip crops its pictures to the page's aspect by default; `fit = "height"` keeps each
  picture's own shape at one shared height instead, the log's default. Each cell flexes by its ratio
  and is capped, so one panorama cannot take the row.
- **Kind** says how a picture sits on the page. A photo is drawn as it is. A drawing is line art on
  white that inverts in the dark through `--ds-drawing-filter` and turns its hue back, so an orange
  stroke stays orange. A shot (a screenshot, a render) sits on `--ds-mat`, white in a light scheme
  and the page ground in a dark one, so its own white edge has a frame to stop at.
- **Inline drawings.** An `<img>` cannot see the page's CSS, so an SVG whose strokes wear
  `ds-drawing__` classes is inlined and follows the scheme by its classes rather than a filter.
- **Insets**: a second, small picture in a panel's top corner, opened full size by `popover`.
- **Alt text is required**: the parser refuses the file rather than the renderer emitting an empty
  attribute.

## The viewer

Every picture outside a comic opens a full-size viewer, a `<dialog>` driven by
[`src/client/gallery.js`](../src/client/gallery.js). A comic panel is read in its row, so it opens
the viewer only when its page or the panel names a group, never by the document's; the opener lies
behind the boxes, so a tap on the words still reads them. A picture with `full` opens that file
instead of itself, so a thumbnail can stay small.

- **Groups bound the stepping.** Each opener carries `data-ds-gallery="<group>"`; prev and next step
  within the group and the counter counts it, wrapping at the ends. The document is one group,
  `story`, unless the caller names another. `gallery = "<name>"` on a page or a picture starts its
  own group, so a build log steps through its versions without the essay's photos in between;
  `gallery = false` opts a picture out. The nearest setting wins: picture, page, caller.
- **Caption style** is `caption-style` on a picture or page, or the caller's default: `label` (small
  capitals, the default), `prose` (sentence case at the measure, for a caption that says something),
  `none`, or `viewer`: nothing under the picture and the caption in the viewer as prose, for a row
  of pictures whose captions would crowd the page. The viewer clones the figure's own caption, so a
  `viewer` caption stays in the markup, hidden; on a picture that opens no viewer it shows, rather
  than being lost.
- **The bar is slots.** The `Gallery` component draws counter, caption, prev, next and close, each a
  snippet a caller can replace, in the order `parts` gives; a part left out is not drawn. The client
  finds each by its data attribute (`data-ds-gallery-counter`, `-caption`, `-prev`, `-next`,
  `-close` inside `data-ds-gallery-view`), never by position, so any order works. A group of one
  hides its steppers. `words` replaces the four labels, `{i} of {n}` included.
- **Keys**: left and right arrows or `h` and `l` step, Escape and a backdrop click close, and focus
  returns to the opener. A picture in a hidden mood is skipped, since it has no box.

## Page ids

A page's anchor is `#p` and its number unless it carries an `id`. A number moves whenever a page
lands above it, and a link to it then lands on the wrong page without failing, so any linked page
takes an id; an id never has the form `p` plus digits, and a duplicate fails validation.

## Facts

A free `[facts]` table, on the document or a page, drawn as a spec sheet. Open rather than a schema,
because a cad model's page is a story whose facts are its measurements.

## Wiring

`render('story', doc, options)` from `@partwright/design-system/render`, or `ds render story`. The
document is a raw TOML object or one `validate` already returned. The caller decides where every
file lives; nothing in a document names a domain, a path or a person.

- `asset(src)` maps a src as written to its URL, `full` and `href` included. The CLI copies each
  file to `assets/<stem>.<hash><ext>`, because an edge cache keys on the name, and leaves a src that
  is already a URL, rooted or an anchor alone. It reads the files beside the TOML, or under `--base
  DIR` for a caller whose pictures sit elsewhere; `--linked` copies nothing and keeps every src as
  written, for a caller that serves them itself. Drawings are still read to inline them.
- `svg(src)` returns a drawing's markup to inline it, or nothing to leave it an `<img>`. The CLI
  inlines a file that wears `ds-drawing__` classes.
- `sample(src)` returns a tree row's sample text; the template trims it.
- `storyHead: false` drops the title and standfirst, for a chrome that draws them; the default is on
  except inside the Chrome template, which then draws the story's facts under its title.
- `--fragment` returns one `<article>` with its viewer inside and nothing around it, for a site
  whose own chrome wraps it: the homepage renders through two paths, and a renderer that knew that
  chrome would be wrong the day it changed. Without it the page is a masthead and a sheet; `chrome`
  wraps it in the Chrome template instead.
- `moods: [{scheme, doc}]` renders one document per side on one page, each shown only while its side
  is: a comic drawn twice, once for day and once for night. `ds render story <light> <dark> --moods`
  is the CLI's form. Each mood's anchors are prefixed with its scheme so the two never collide, and
  each mood takes its own `asset`, `svg` and `sample`, since its files sit beside it.
- `gallery: {group, captionStyle, parts, words}` sets the viewer's defaults for the page.

Not carried over from hang: source excerpts, live HTML fences and their preview frame. Those are the
reading pipeline's; a fence here renders as code.

## The other templates

- **chrome** wraps a fragment or a template's markup in the site's frame: marks, masthead with the
  scheme switch, opening (its standfirst inline Markdown), `facts` as a spec under it, count band, a
  `bar` across the sheet for a tab strip, the sheet and a plate of prev, up and next links. `place`
  gives the band's right end to the tabs script, which names the open tab there. `reading-parts` and
  a story's `chrome` option compose it.
- **index** is a site's front page: tabs over groups, each a room of label cards with its blurb, and
  an optional door, an overlay a double Escape shows, since Escape has nothing else to close there.
  Tabs follow the URL hash, so a group is linkable.
- **door** is the door alone, a word and a label, for a page that is nothing but an entrance.
- **shelf** lists stories as cover cards, each cover and title in both moods, under a heading with
  swatches, a blurb and a count: a comic's archive page.

Typedefs for every document are in [`src/types.js`](../src/types.js).
