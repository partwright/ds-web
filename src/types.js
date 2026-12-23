// Every JSDoc typedef a consumer imports. Nothing runs here; `svelte-check` reads it.

/**
 * @typedef {object} ThemeMeta
 * @property {string} name matches the file stem
 * @property {string} label shown in a picker
 * @property {'system' | 'light' | 'dark'} default-scheme
 * @property {number} order picker position
 */

/**
 * A validated theme file. Sections mirror `tokens/schema.js`; every palette, syntax and voice scheme
 * holds every role as lowercase `#rrggbb`.
 * @typedef {object} Theme
 * @property {ThemeMeta} meta
 * @property {Record<string, string | number>} font
 * @property {Record<string, string | number> & { base: string, scale: number }} type
 * @property {Record<string, string> & { step: string }} space
 * @property {Record<string, string>} shape
 * @property {Record<string, string | number>} code
 * @property {Record<string, string | number> & { image: string }} grain
 * @property {Record<string, Record<string, string>>} palette
 * @property {Record<string, Record<string, string>>} syntax
 * @property {Record<string, Record<string, string>>} voice
 */

/**
 * What `render()` hands back: the page or fragment, the stylesheet it needs and the one client
 * script. Strings, so a caller can inline or write them.
 * @typedef {object} Rendered
 * @property {string} html
 * @property {string} css
 * @property {string} js
 */

/**
 * @typedef {object} RenderOptions
 * @property {string} [theme] theme name, default `mono`
 * @property {boolean} [fragment] body markup only, no document shell
 * @property {string} [lang] the `<html lang>`, default `en`
 * @property {string} [title] the tab's title, over the one the template takes from the document
 * @property {boolean | import('./fonts/index.js').Typeface} [inlineFonts] embed the faces (true:
 *   `INTER`) and point the font tokens at them, for a page that must open offline
 * @property {string} [favicon] the tab's icon, a URL (a `data:` one keeps the page one file)
 * @property {string} [description] the page's `<meta name="description">`, for a link preview
 * @property {Links} [links] the parts the page links rather than inlines
 * @property {string} [head] more head tags, after the system's: a robots line, a page script
 */

/**
 * A part's URL as the caller serves it, or a function that stores the part's text (a hashed
 * asset, say) and returns its URL.
 * @typedef {string | ((text: string) => string)} Link
 */

/**
 * Where a full page links its parts; a part left out stays inlined. `fonts` is the faces sheet:
 * `inlineFonts`' rules, or a self-hosting caller's own file.
 * @typedef {object} Links
 * @property {Link} [theme] `theme-<name>.css`
 * @property {Link} [fonts]
 * @property {Link} [css] `ds.css`, and a template's sheet after it (an explainer's demos)
 * @property {Link} [js] `ds.js`; the page's own module imports `mountDemos` from it
 */

// --- reading ---------------------------------------------------------------

/**
 * A tree preview's sample: a CSV as a table, highlighted inline HTML, or plain text.
 * @typedef {{ table: { head: string[], rows: string[][] } } | { code: string } | { text: string }} TreeSample
 */

/**
 * One row of a hand-written folder tree, in display order.
 * @typedef {object} TreeRow
 * @property {string} name a trailing `/` marks a folder
 * @property {number} depth 0 at the root
 * @property {string} [kind]
 * @property {string} [size]
 * @property {string} [why] the preview's line on why the file exists, inline HTML
 * @property {TreeSample} [sample] what the file holds, trimmed
 * @property {string} [title] the preview's heading as inline HTML, such as the name linked to
 *   the real file; the name (or its FileChip with `open`) without one
 * @property {string} [open] the dialog entry the preview's name opens
 * @property {boolean} [muted]
 * @property {boolean} [default] previewed while nothing is selected
 */

// --- story (1D): hang's document model and the story components' props ---------------------

/** @typedef {'cover' | 'text' | 'single' | 'split' | 'strip' | 'pair' | 'tree' | 'comic' | 'log'} StoryLayout */
/** @typedef {'photo' | 'drawing' | 'shot'} StoryKind */
/** @typedef {'aspect' | 'height'} StoryFit */
/** @typedef {'label' | 'prose' | 'none' | 'viewer'} StoryCaptionStyle */

/**
 * A log entry's version: one, or the first and last of several collapsed into one entry.
 * @typedef {object} StoryVersion
 * @property {number | null} from
 * @property {number} to
 */
/** @typedef {'left' | 'right'} StorySide */
/** @typedef {[number, number]} StoryAspect width and height, as in "16:9" */
/** @typedef {Record<string, string | number>} StoryFacts free rows drawn as a spec sheet */

/**
 * The real thing a drawing stands for, small in the media's top corner.
 * @typedef {object} StoryInset
 * @property {string} src
 * @property {string} alt
 */

/**
 * A picture as the document wrote it; `src` is the caller's to map to a URL.
 * @typedef {object} StoryMedia
 * @property {string} src
 * @property {string} alt required: a picture with no words is one some readers never get
 * @property {string} caption inline Markdown, or empty
 * @property {StoryAspect | null} aspect the page's unless the media sets its own
 * @property {StoryInset | null} inset
 * @property {number} span cells of a comic row, 1 to 3; 1 elsewhere
 * @property {string} label plain text at the head of a comic panel's first box
 * @property {string[]} boxes inline Markdown per caption box; none is a silent panel
 * @property {StoryKind} kind photo unless the document says otherwise
 * @property {string} full the large picture the viewer opens, or empty for `src`
 * @property {string | false | null} gallery its viewer group, false for none, null for the page's
 * @property {StoryCaptionStyle | null} captionStyle the viewer's caption, null for the page's
 */

/**
 * One line of a tree: a directory when its name ends in a slash.
 * @typedef {object} StoryRow
 * @property {string} name
 * @property {number} depth 0 for the root, at most one deeper than the row above
 * @property {string} kind
 * @property {string} size
 * @property {string} why inline Markdown: what the file is for
 * @property {string} sample a trimmed copy beside the document
 * @property {string} href the real file the preview's name links to
 * @property {boolean} muted there, but not the point
 * @property {boolean} default previewed while no row is selected
 */

/**
 * @typedef {object} StoryPage
 * @property {StoryLayout} layout
 * @property {string} id the anchor in place of the page number, or empty
 * @property {string} heading inline Markdown, or empty
 * @property {string} text block Markdown, or empty
 * @property {StorySide} side only meaningful on a split
 * @property {StoryAspect | null} aspect inherited by every media on the page
 * @property {StoryFacts} facts
 * @property {StoryMedia[]} media
 * @property {string[]} columns a pair's two Markdown blocks
 * @property {string[]} more a pair's read-on line per column, empty for none
 * @property {StoryRow[]} rows only a tree has them
 * @property {StoryVersion | null} version only a log entry has one
 * @property {string} date a log entry's, free text, or empty
 * @property {boolean} pending a log entry still to come
 * @property {StoryFit} fit how a strip's or a log's row shares its space
 * @property {string | false | null} gallery the viewer group of its pictures, null for the
 *   document's
 * @property {StoryCaptionStyle | null} captionStyle the viewer's caption for its pictures
 */

/**
 * What `validate` returns from a story TOML or JSON.
 * @typedef {object} StoryDocument
 * @property {string} title
 * @property {string} standfirst inline Markdown, or empty
 * @property {string} date free text, or empty
 * @property {StoryFacts} facts
 * @property {StoryPage[]} pages
 */

/**
 * @typedef {object} StoryTable
 * @property {string[]} head
 * @property {string[][]} rows
 */

/** @typedef {[string, string]} StoryFact a key as text and its value as rendered HTML */

/**
 * A picture as the components take it: the URL resolved, the caption rendered.
 * @typedef {object} StoryPicture
 * @property {string} src the URL the page asks for
 * @property {string} alt
 * @property {StoryAspect | null} [aspect]
 * @property {string} [caption] rendered inline HTML
 * @property {StoryInset | null} [inset] its `src` a URL
 * @property {string} [svg] a drawing's markup, inlined so its lines take the tokens
 * @property {boolean} [eager] on the opening page: loads with the title, not after it
 * @property {string} key unique on the page; names the inset's popover
 * @property {StoryKind} [kind] its ground and what the dark scheme does to it
 * @property {string} [full] the URL the viewer opens; the picture itself without one
 * @property {string | false} [gallery] the viewer group it steps within; false or absent: none
 * @property {StoryCaptionStyle} [captionStyle] how the viewer captions it, label by default
 */

/**
 * @typedef {object} StoryBox
 * @property {string} html rendered inline HTML
 * @property {string} words what a reader reads in it, markup and link targets left out
 */

/**
 * @typedef {object} StoryPanelExtra
 * @property {number} [span] cells, 1 to 3
 * @property {string} [label] plain text heading the first box
 * @property {StoryBox[]} [boxes] at most two; none is a silent panel
 */
/** @typedef {StoryPicture & StoryPanelExtra} StoryPanel */

/**
 * What every layout component takes besides its media: the anchor, the plate number, and the
 * page's words already rendered to HTML.
 * @typedef {object} StorySection
 * @property {string} id the anchor, `anchor()` of the page
 * @property {string} [number] "01 / 05", from `place()`; a comic row shows none
 * @property {string} [heading] rendered inline HTML
 * @property {string} [text] rendered block HTML
 * @property {StoryFact[]} [facts]
 */

// --- end story ----------------------------------------------------------------------------

export {};

// core

/**
 * One row of a Spec: the field, then its value as plain text.
 * @typedef {[string, string]} SpecRow
 */

// --- reading pipeline (2E): the explainer definition and the block tree --------------------

/**
 * A file or directory as a definition names it: `new URL('content/', import.meta.url)` or a path.
 * @typedef {URL | string} Where
 */

/**
 * What a custom marker hands back: Markdown, parsed in place as the page's own, or a component
 * of `src/components` by name with its props.
 * @typedef {string | { component: string, props: Record<string, unknown> }} MarkerResult
 */

/** @typedef {(arg: string | null) => MarkerResult} Marker */

/**
 * The words the pipeline and the shell write, in the explainer's language. Every field has an
 * English default.
 * @typedef {object} Words
 * @property {string} [lang] `en`
 * @property {string} [contents] the tab strip's label, `Contents`
 * @property {string} [more] a more-link, `More: {title} →`
 * @property {string} [term] a hint mark's label, `What it means: {term}`
 * @property {string} [note] a link note's mark, `A note on {site}`
 * @property {string} [close] the dialog's close tag, `Close`
 * @property {string} [live] a live frame's title, `Live example`
 * @property {string} [minutes] `{n} min read`
 * @property {string} [overview] a second-level strip's first tab, `Overview`
 * @property {string} [aside] the word before an aside's summary, `tl;dr`
 * @property {string} [expand] the button under it, `Tell me more`
 * @property {string} [scheme] the scheme switch's label, `Theme`
 * @property {string} [schemeAuto] `Auto`
 * @property {string} [schemeLight] `Light`
 * @property {string} [schemeDark] `Dark`
 * @property {string} [search] the search button's label and the dialog's title, `Search`
 * @property {string} [searchHint] the field's placeholder, `A word or a phrase`
 * @property {string} [searchNone] `Nothing found`
 * @property {string} [searchMore] the button under a group's first hits, `{n} more`
 */

/**
 * @typedef {object} DiagramSource
 * @property {Where} file a hand-drawn SVG in the `d-*` classes
 * @property {string} [caption]
 */

/**
 * An explainer: Markdown pages plus demos, files, trees, diagrams and markers, rendered by the
 * Reading template. Field for field explainer-kit's `Explainer`, camelCase, same defaults; no
 * `styles`, since a consumer ships no CSS.
 * @typedef {object} Explainer
 * @property {string} title
 * @property {Where} content a directory of `<id>.md`, each opening with its `## ` title
 * @property {string[]} pages page ids in reading order
 * @property {string} [overview] `overview`: the page whose sections are numbered steps
 * @property {Record<string, string>} [labels] a page's tab label, its title by default
 * @property {Record<string, string[]>} [under] second-level tabs: `{ agents: ['claude'] }` opens `claude`
 *   from a strip inside the `agents` tab, whose own page is that strip's `words.overview`
 * @property {string[]} [asides] pages no tab shows: `::aside <id>::` draws the first paragraph and a
 *   button that opens the rest in the dialog
 * @property {string} [glossary] an aside the header opens, whole
 * @property {Words} [words]
 * @property {Where | null} [demos] a module exporting `DEMOS`, `name: (root) => void`
 * @property {Record<string, unknown>} [data] JSON a demo reads from `#data`
 * @property {Record<string, Marker>} [markers] the explainer's own `::name arg::` lines
 * @property {Record<string, string>} [terms] `[text](#term:name)` puts a (?) after the text
 * @property {Record<string, Where>} [files] a `name` code chip, or a tree row's `read`, opens it
 * @property {Record<string, Where>} [trees] `tree.toml` files by marker name
 * @property {Record<string, DiagramSource>} [diagrams]
 * @property {import('./highlight/code.js').CodeIndex[]} [code] where snippet names link to
 * @property {string[] | null} [external] capitalised snippet names defined elsewhere; set, any
 *   other that does not link fails
 * @property {Where[]} [publicCheckouts] nested checkouts the repo ignores but the owner
 *   publishes; their tracked files may open
 * @property {Where[]} [frameStyles] sheets a live frame loads after the page's
 * @property {Where | null} [demoStyles] the demos' one stylesheet, `web/demo.css`, the file `ds.toml`
 *   allows: after ds.css in the page and in `parts.json`'s `css`
 * @property {string} [theme] `mono`
 * @property {import('./fonts/index.js').Typeface | null} [typeface] `INTER`; null keeps the
 *   theme's own faces, which the file then does not ship
 * @property {'last' | 'all'} [tables] `last`: which columns wrap
 * @property {'wide' | 'theme'} [measure] `wide` (100ch) or the theme's measure
 * @property {number} [diagramMinScale] 0.75: the narrowest a diagram shrinks to before it scrolls
 * @property {number} [previewCellChars] 22: a tree preview's CSV cells are cut to this
 * @property {number} [wordsPerMinute] 220 for `::minutes::`; Russian reads slower, around 180
 * @property {string} [lede] inline Markdown for a host page's shell: `--parts` only
 * @property {Record<string, string>} [shell] the words a host page puts around the sections
 * @property {number} [searchHits] 3: the hits a search group shows before its more-button
 * @property {boolean} [overviewLede] false: the overview's first paragraph as its lede
 */

/** @typedef {{ src: string, alt: string, caption?: string, svg?: boolean }} FigureBlock */

/**
 * The block tree a page parses to, one node per thing the Reading template draws. Inline content
 * (`html`, table cells) is inline HTML the pipeline rendered from tokens and components; table
 * heads are text.
 * @typedef {{ type: 'paragraph', html: string, tight?: boolean }
 *   | { type: 'heading', level: number, html: string }
 *   | { type: 'list', ordered: boolean, start?: number, items: Block[][] }
 *   | { type: 'quote', blocks: Block[] }
 *   | { type: 'rule' }
 *   | { type: 'html', html: string }
 *   | { type: 'table', head: string[], rows: string[][], labels: 'last' | 'all' }
 *   | { type: 'figures', row: boolean, figures: FigureBlock[] }
 *   | { type: 'cols', columns: Block[][] }
 *   | { type: 'demo', name: string, ruled: boolean }
 *   | { type: 'more', links: Array<{ href: string, label: string }> }
 *   | { type: 'minutes', minutes: number, words: string }
 *   | { type: 'aside', entry: string, summary: string, label: string, more: string }
 *   | { type: 'tree', name: string, rows: TreeRow[] }
 *   | { type: 'diagram', svg: string, viewBox: string, width: number, label: string, minScale: number, caption?: string }
 *   | { type: 'live', code: string, lines: string[], title: string, styles?: string }
 *   | { type: 'code', lang: string, tokens: string, wrap: boolean }
 *   | { type: 'component', name: string, props: Record<string, unknown> }} Block
 */

/**
 * What a dialog entry shows: a Markdown file's blocks, an aside page at the dialog's full size, a
 * CSV, numbered source, or code.
 * @typedef {{ kind: 'doc', blocks: Block[] }
 *   | { kind: 'page', blocks: Block[] }
 *   | { kind: 'table', head: string[], rows: string[][] }
 *   | { kind: 'source', lines: string[], first: number }
 *   | { kind: 'code', tokens: string }} EntryBody
 */

/**
 * @typedef {object} Entry
 * @property {string} key what the opener names
 * @property {string} title the dialog's bar
 * @property {EntryBody} body
 */

/**
 * One page parsed: the Section's props, its blocks, and the dialog entries it opened first.
 * @typedef {object} ReadingPage
 * @property {string} id
 * @property {string} title
 * @property {string} label its tab
 * @property {string} [under] the page whose tab holds this one's
 * @property {boolean} overview
 * @property {string} [lede] inline HTML, with `overviewLede`
 * @property {Block[]} blocks
 * @property {Entry[]} entries
 */

/**
 * `parts.json`: the sections for a host page that brings its own shell. Keys as explainer-kit
 * wrote them; `js` runs in one module after `import { mountDemos }` from `ds.js`.
 * @typedef {object} ReadingParts
 * @property {string} title
 * @property {string} lede
 * @property {Record<string, string>} shell
 * @property {Array<{ id: string, label: string, html: string, under?: string }>} pages
 * @property {{ id: string, label: string }} [glossary] the dialog entry a header button opens
 * @property {SearchWords} [search] the search button's words and its hits per group
 * @property {string} css
 * @property {string} js
 * @property {Record<string, unknown>} data
 */

/**
 * What a host draws the search with: `Search`'s props bar the glossary.
 * @typedef {{ label: string, placeholder: string, none: string, more: string, top: number }} SearchWords
 */

/**
 * The `reading-parts` document: a `parts.json` and the site's Chrome round it; the Chrome's title
 * and standfirst default to the parts' title and lede.
 * @typedef {ReadingParts & { chrome?: Omit<ChromeDocument, 'fragment' | 'title'> & { title?: string } }} ReadingPartsDocument
 */

// --- end reading pipeline -----------------------------------------------------------------

// --- 2F: the picture viewer and the page templates ------------------------------------------

/** @typedef {'prev' | 'counter' | 'caption' | 'next' | 'close'} GalleryPart */

/**
 * The viewer's words: the steppers, the close, and the counter with `{i}` and `{n}`.
 * @typedef {object} GalleryWords
 * @property {string} prev
 * @property {string} next
 * @property {string} close
 * @property {string} of
 */

/**
 * How a template sets up the page's picture viewer.
 * @typedef {object} GalleryOptions
 * @property {string | false} [group] the document's group, `story` by default; false keeps every
 *   picture out of the viewer unless a page or a picture names a group
 * @property {StoryCaptionStyle} [captionStyle] for pictures that set none; label by default
 * @property {GalleryPart[]} [parts] the bar's parts in order; one left out is dropped
 * @property {Partial<GalleryWords>} [words]
 */

/**
 * A mood: one of two documents telling the same story for a light page and a dark one.
 * @typedef {object} StoryMood
 * @property {'light' | 'dark'} scheme the side whose schemes show it
 * @property {unknown} doc a story document, raw or validated
 * @property {StoryOptions['asset']} [asset] reads this mood's files, over the call's
 * @property {StoryOptions['svg']} [svg]
 * @property {StoryOptions['sample']} [sample]
 */

/**
 * What the Story template takes besides its document, from `render('story', doc, options)`.
 * Every function is the caller's decision about where a file lives; the template decides none.
 * @typedef {object} StoryOptions
 * @property {(src: string) => string} [asset] a src as written to the URL the page asks for
 * @property {(src: string) => string | null} [svg] a `.svg` src's markup to inline, so its
 *   `ds-drawing__` layers take the tokens; null links it as a picture
 * @property {(src: string) => string} [sample] a tree row's sample file's text, which the
 *   template trims
 * @property {boolean} [storyHead] draw StoryHead; default true, false when a Chrome frame titles it
 * @property {StoryMood[]} [moods] two documents in place of `doc`, each shown by its side
 * @property {GalleryOptions} [gallery]
 * @property {string[]} [schemes] the switch's list on a full page or over moods; first is default
 * @property {Omit<ChromeDocument, 'fragment'>} [chrome] wrap a full page in the site's Chrome
 */

/**
 * A neighbour link in the Plate: the previous, the way up, the next.
 * @typedef {object} ChromeLink
 * @property {string} href
 * @property {string} label
 */

/**
 * The shell homepage draws around a fragment: Marks, a Masthead with the site, the kind of page
 * and the scheme switch, an Opening title, a CountBand, the fragment, and a Plate of neighbours.
 * @typedef {object} ChromeDocument
 * @property {string} [fragment] the page's body, HTML a template rendered
 * @property {string} title the Opening's title and the document's, plain text
 * @property {string} [standfirst] under the title, inline Markdown
 * @property {string} [colophon] a muted line under the standfirst, inline HTML
 * @property {string} [kind] the masthead's middle word: made, story, the explainer's title
 * @property {[string, string]} [count] the CountBand's two ends
 * @property {boolean} [place] the band's right end names the open tab of the strip in `bar`,
 *   written by the tabs script, in place of `count`'s second
 * @property {StoryFact[]} [facts] spec rows under the Opening, values inline HTML; a Story in the
 *   Chrome without its StoryHead hands its own here
 * @property {{ prev?: ChromeLink, up?: ChromeLink, next?: ChromeLink }} [neighbours]
 * @property {string[]} [schemes] the switch's list, first the default
 * @property {ChromeLink} [site] the masthead's first slot, linking the index
 * @property {string} [lang]
 */

/**
 * One wall label on the index.
 * @typedef {object} IndexItem
 * @property {string} name
 * @property {string} medium
 * @property {string} [what] one line, `*asterisks*` italicise
 * @property {boolean} [archived]
 * @property {string} [href]
 */

/**
 * @typedef {object} IndexGroup
 * @property {string} name the tab's label and its panel's id
 * @property {string} [blurb]
 * @property {IndexItem[]} items the caller merges models and stories in before rendering
 */

/**
 * Homepage's index as a document: site.toml's groups and the site's copy.
 * @typedef {object} IndexDocument
 * @property {string[]} schemes
 * @property {string} wordmark
 * @property {string} standfirst
 * @property {string} [colophon]
 * @property {[string, string]} [masthead] the masthead's first two slots; the switch is the third
 * @property {string} [plate]
 * @property {IndexGroup[]} groups
 * @property {{ word: string, label: string }} [door] the double-Escape overlay; none without it
 * @property {{ sections?: string, works?: string, tabs?: string, archived?: string }} [words]
 *   `{n}` counts; English by default
 */

/**
 * A domain's door: one word and its label on the band.
 * @typedef {object} DoorDocument
 * @property {string} word
 * @property {string} label
 */

/**
 * One work on the shelf, linking `<id>/`. Two covers and two titles for a work in two moods.
 * @typedef {object} ShelfEntry
 * @property {string} id
 * @property {string | { light: string, dark: string }} title
 * @property {string} light the cover's URL, or the light mood's
 * @property {string} [dark] the dark mood's cover
 * @property {string} [date] over the title
 * @property {string} [note] under the title
 */

/**
 * cancel-capture's shelf: a work's palette, its covers, newest first as the caller orders them.
 * @typedef {object} ShelfDocument
 * @property {string} title
 * @property {string} [top] the line over the title
 * @property {string} [blurb]
 * @property {string[]} [swatches] `#rrggbb`
 * @property {string} [count] over the covers
 * @property {string[]} [schemes]
 * @property {ShelfEntry[]} entries
 */

// --- console ---------------------------------------------------------------

/** @typedef {'ok' | 'warn' | 'danger'} ConsoleTone a value's or an action's */
/** @typedef {ConsoleTone | 'busy'} ConsoleState a status `Tag`'s; `busy` is work under way */

/**
 * One thing in a readout's list, a line of its own: `href` links its name, `note` sits under it,
 * `value` is what it reads, in `tone`. `choice` is a select that posts `name` to `action` when
 * set, its `label` the empty first option; `toggle` a button posting to its `action`, held when
 * `pressed`.
 * @typedef {object} ConsoleItem
 * @property {string} text
 * @property {string} [href]
 * @property {string} [note]
 * @property {string} [value]
 * @property {ConsoleTone} [tone]
 * @property {{ action: string, name: string, label: string, options: Array<[string, string]> }} [choice]
 * @property {{ action: string, label: string, pressed?: boolean }} [toggle]
 */

/**
 * The list's pages under it, as the consumer words and addresses them: a link without `href` is
 * plain text, `current` the page shown. `label` names the strip for a screen reader.
 * @typedef {{ label: string, links: Array<{ text: string, href?: string, current?: boolean }> }} ConsolePager
 */

/**
 * One subsystem on the board: its verdict, its measurements as `[field, value, tone?]` rows,
 * `lists` of things each on a line with its own link and controls, and a run of tags for a set of
 * like things (peers). A tag with an `action` is a button that posts there, `pressed` when it is a
 * toggle held on; `actions` are the readout's own buttons, at its foot. `prompt` is one line of
 * text posted as `name` to `action`. `href` makes the title a link to the subsystem's own page.
 * @typedef {object} ConsoleReadout
 * @property {string} title
 * @property {string} [href]
 * @property {{ text: string, tone?: ConsoleState }} [state]
 * @property {Array<[string, string, ConsoleTone?]>} [rows]
 * @property {Array<{ title?: string, items: ConsoleItem[], pager?: ConsolePager }>} [lists]
 * @property {{ action: string, name: string, submit: string, placeholder?: string }} [prompt]
 * @property {Array<{ text: string, tone?: ConsoleState, action?: string, pressed?: boolean }>} [tags]
 * @property {Array<{ action: string, label: string, tone?: ConsoleTone }>} [actions]
 */

/**
 * One setting. `value` is a string, a number or, for a switch, a boolean; a switch posts `on`
 * when set and nothing when clear. `options` are a choice's `[value, label]` pairs.
 * @typedef {object} ConsoleKnob
 * @property {string} name the form field
 * @property {string} label
 * @property {'text' | 'number' | 'area' | 'switch' | 'choice'} kind
 * @property {string | number | boolean | null} [value]
 * @property {string} [placeholder] what an empty text stands for
 * @property {string} [hint] one line under the row
 * @property {number} [min]
 * @property {number} [max]
 * @property {number} [step]
 * @property {number} [rows] an area's height in lines
 * @property {Array<[string, string]>} [options]
 * @property {boolean} [disabled]
 * @property {string} [error] what is wrong with the value, under the row in the danger ink
 */

/**
 * A form posted to the caller's server. A `wide` group takes the whole row and sets its knobs
 * side by side: long texts.
 * @typedef {object} ConsoleForm
 * @property {string} action
 * @property {string} submit the button's word
 * @property {string} [note] beside the button: what pressing it costs
 * @property {Array<{ title?: string, wide?: boolean, knobs: ConsoleKnob[] }>} [groups]
 */

/**
 * What a fold holds. A table's cells are plain text, escaped by the template.
 * @typedef {{ kind: 'table', head: string[], rows: string[][], labels?: 'last' | 'all' }
 *   | { kind: 'spec', rows: SpecRow[] }
 *   | { kind: 'form', form: ConsoleForm }
 *   | { kind: 'text', text: string }
 *   | { kind: 'code', text: string, language?: string, wrap?: boolean }
 *   | ConsoleSubfold} ConsoleBlock
 */

/**
 * A fold inside a fold or a dialog: one part of a record, a small row while shut. `note` sits muted
 * beside the title; `raw`, the part's own record, is shown in place of its blocks by a button at
 * the row's end named `rawLabel`.
 * @typedef {{ kind: 'fold', title: string, note?: string, open?: boolean, raw?: string, rawLabel?: string, blocks: ConsoleBlock[] }} ConsoleSubfold
 */

/**
 * A record opened over the page, as wide as it reads; `open` shows it as the page loads.
 * @typedef {{ key: string, title?: string, open?: boolean, blocks: ConsoleBlock[] }} ConsoleDialog
 */

/**
 * One deck of a console: the whole page, or a tab of it.
 * @typedef {object} ConsolePart
 * @property {ConsoleReadout[]} [readouts]
 * @property {ConsoleForm} [knobs]
 * @property {Array<{ id: string, title: string, open?: boolean, live?: boolean, blocks: ConsoleBlock[] }>} [folds]
 */

/**
 * A tab, its `id` in the hash while it is open. With `tabs` of its own it is a second strip, and
 * its knobs and folds go inside those; its readouts stand above the strip.
 * @typedef {{ id: string, label: string, tabs?: Array<{ id: string, label: string } & ConsolePart> } & ConsolePart} ConsoleTab
 */

/**
 * A console page: its own readouts, knobs and folds, or `tabs` that each hold theirs. `refresh` is
 * how often, in seconds, the readouts, the notice and every `live` fold are reread from the server;
 * zero or absent draws them once.
 * @typedef {object} ConsoleDocument
 * @property {string} title the masthead's start and the tab
 * @property {string} [place] the masthead's middle
 * @property {string} [lang]
 * @property {number} [refresh]
 * @property {{ label: string, text: string, tone?: ConsoleState }} [notice] the last action's outcome
 * @property {ConsoleReadout[]} [readouts] required without `tabs`
 * @property {ConsoleForm} [knobs]
 * @property {ConsolePart['folds']} [folds]
 * @property {ConsoleTab[]} [tabs] the open one is in the hash, `#/<id>`
 * @property {string} [tabsLabel] the strip's name for a screen reader; the title by default
 * @property {ConsoleDialog[]} [dialogs] records opened over the page, one at a time
 * @property {string} [close] the dialog's cross, for a screen reader
 * @property {string[]} [schemes]
 */
