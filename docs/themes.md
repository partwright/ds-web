# Themes

A theme is one TOML file in [`themes/`](../themes). It holds every value the system has: the
palette, the faces, the scale, the spacing step and the two shape constants. Nothing outside those
files names a colour or a typeface, so swapping a theme swaps the whole site and touches no
stylesheet.

[`src/tokens/build.js`](../src/tokens/build.js) turns each file into `theme-<name>.css`, a block of
custom properties under `--ds-`. Every component's style reads those properties and declares no
value of its own.

## The schema is closed

Every key is required, and no other key is allowed. A theme missing `muted` would otherwise render
as an inherited colour somewhere three pages away, and a theme with `line-sofT` would lose that
value in silence. Both are errors here, named by key, before anything is written.

The sections: `[meta]`, `[font]`, `[type]`, `[space]`, `[shape]`, `[code]`, `[grain]`,
`[palette.light]` and `[palette.dark]`. Every theme carries both schemes - a day/night pair is the
unit, not a single mood. `[meta].default-scheme` chooses whether the machine's preference decides or
one scheme is forced; `[meta].order` places the theme in the reference page's picker.

## Extra schemes

A theme may add more schemes beside the pair, each as a `[palette.<name>]`, a `[syntax.<name>]` and
a `[voice.<name>]` with every role filled and held to the same contrast floors. `mono` adds `white`
and `black`: the same roles with the warmth taken out and the ground pushed to the extreme. The
machine's preference never picks one. A page asks for it by setting `data-ds-scheme` to its name,
and the build writes that block after the media query, so the name wins over a dark machine the same
way `light` does.

Each block also sets `color-scheme`, and the build computes it from the palette rather than reading
a key: light when the ink is darker than the page. A consumer that tunes a colour per ground can use
`light-dark()`, which follows `color-scheme` and so picks up a new scheme without naming it.
Anything that is not a colour - an opacity, a blend mode - has no such function, so `[grain]` holds
a light and a dark value of each and the build writes one pair into every scheme's block by its
computed ground: a new scheme picks up the grain without naming it. The same rule writes the `SIDED`
tokens in `src/tokens/schema.js`, which no theme sets: `--ds-drawing-filter` turns a line drawing
negative on a dark ground, and `--ds-light-only` / `--ds-dark-only` show a block kept for one side,
as a story's two moods are.

## The seventeen colour roles

Terminal schemes solved this problem first, and the naming here is taken from where the web already
agrees. base16 splits eight neutrals from eight hues; Catppuccin refines the neutrals into three
separate ladders - grounds, surfaces, inks - which is the decomposition that actually survives
contact with a layout. Radix names each step by the job it does. GitHub's Primer supplies the
`default` / `muted` / `emphasis` modifier ladder, and shadcn/ui supplies the rule that every fill
has a matching ink token so contrast is structural rather than checked case by case.

Sixteen is the number that holds all of that with nothing spare, plus the one a picture needs:

| role                     | what it paints                                                 |
|--------------------------|----------------------------------------------------------------|
| `bg`                     | the page itself                                                |
| `surface`                | a panel raised off it                                          |
| `raised`                 | a panel on that panel: code, input, well                       |
| `line`                   | a hairline that has to be seen                                 |
| `line-soft`              | a hairline inside dense work, that must not shout              |
| `text`                   | primary ink                                                    |
| `muted`                  | secondary ink: metadata, captions, labels                      |
| `faint`                  | a mark nobody has to read: a numeral, a fold's arrow, a ring   |
| `accent` / `accent-ink`  | the one signpost, used as a fill, and what stays legible on it |
| `band` / `band-ink`      | the inverted strip that keeps its colour in both schemes       |
| `ok` / `warn` / `danger` | state                                                          |
| `mat`                    | under a screenshot with its ground cleared: white, or the page |

A hover ground rather than a hover accent: a panel that reacts shifts its ground, which is the only
move a monotone theme can make and the one that still works when the accent is already spent on the
panel beside it. There is deliberately no `accent-hover` - the accent is a fill, and a fill that
shifts under the pointer is decoration.

`faint` is held to 3:1, the floor of a mark, so nothing that has to be read wears it: a placeholder,
a hint and a disabled value are `muted`, held to 4.5:1. A separate `band` pair because a masthead
that flips to a white slab at dusk is not a masthead.

## Contrast is computed, not trusted

Picking greys by eye is how a theme ends up with body text at 3.8:1 that reads fine on the machine
it was chosen on and nowhere else. `src/tokens/contrast.js` computes the WCAG relative-luminance
ratio for every pair that has to stay legible and fails below the floor, naming the pair and the
number.

The page itself is held to AAA - 7:1 - because that is where the reading happens and it is the one
pair a theme can always afford. A panel is held to 5.5:1, above AA with headroom: a surface exists
to be a step away from the ground, and demanding AAA on every step compresses the ladder until the
steps stop reading as steps. The two rule floors are not a standard; they are the point below which
a hairline stops being visible on the panel it divides.

This is load-bearing. Mapping Catppuccin's published Latte flavour onto these roles failed on four
pairs, and the fix was four real decisions - two floors that were wrong and two colours that were -
rather than four things nobody noticed.

## Shape

`[shape]` holds four lengths. `radius` and `hairline` are the obvious two. `dot` and `dot-pitch` are
there because CSS gives no way to ask for a dotted line: `border-style: dotted` derives the dot's
diameter from the border width and leaves the spacing to the browser, so the same declaration is a
grey smudge at a hairline and a row of squares at three pixels. Drawing the dots from a diameter and
a pitch makes them a value a theme sets, and makes a dotted rule look dotted at the width the rest
of the system uses.

## Highlighting

`[syntax.light]` and `[syntax.dark]` carry six more colours - `keyword`, `name`, `string`, `number`,
`comment`, `punct` - measured against `raised`, since that is the ground a code block sits on. A
comment is held to 3:1 because it is meant to recede; the rest are held to 4.5:1 because they are
code you read.

`[code]` carries the knobs that are not colour: `keyword-weight`, `comment-style` and
`string-style`. They are theme values rather than constants in the stylesheet because a monotone
theme has no hue to spend on a keyword and spends weight instead - which is the same argument the
rest of the system makes, and the reason `mono` can highlight at all.

Monochrome to the last role turned out to be one step too far: weight separates a keyword from a
name, but nothing separates a string from the code around it, and a well of source reads as one grey
mass. So `mono` spends two hues on code and takes both from hues it already owns - a string is the
theme's `ok` colour and a number its `warn` colour. That is the difference between a theme with
three hues used in two places and a theme with a syntax palette; only the second one stops being
monotone.

Mapping Catppuccin here cost nine more adjustments. Catppuccin tunes its accents against `base`, and
a code well is two grounds below that; the published Latte green lands at 2.53:1 on it. Hue and
saturation are kept and only lightness moves, as far as the floor and no further.

## State tints

A status that needs someone stands on a block of its own tone: the build writes `--ds-warn-tint` and
`--ds-danger-tint`, the tone at 16% alpha (`LOUD_MIX` in [`schema.js`](../src/tokens/schema.js)).
The word is held to 4.5:1 on that block over `bg` and `surface`, wherever the bare word holds it,
plus 0.05 for the screen's rounding. A scheme that cannot do it at 16% gets the strongest tint that
can, the same for both tones, so a warning never outshouts a failure; the floor never moves. Mocha
stops at 10%. Latte reaches the full 16% on a `warn` and a `danger` darkened for it: under the
published red the tint stopped at 4% and barely showed. `ok` has no tint: `mono`'s light one would
fall to 4.49:1, and a state that needs nobody is not loud.

## Voices

`[voice.<scheme>]` names four hues, `1` to `4`: who speaks in a demo's stack of turns. No component
paints one as it stands. The build mixes 12% of it into `bg` and 50% into `line` (`VOICE_MIX` in
[`schema.js`](../src/tokens/schema.js)) and writes `--ds-voice-<n>-ground` and `-line`, so a theme
picks a hue and every voice is tinted alike. `text` and `muted` are held on each ground to the
floors `surface` has; the hue itself has no floor, since nothing is read in it.

A speaker is information, not decoration, and weight and rule could not tell three of them apart in
a column of identical rows. The hues are not the state signals: a red turn would read as an error.
`mono` takes the first seeds of [`palettes/hues.toml`](../palettes/hues.toml) that are no state's
colour, the same four in every scheme; Catppuccin its published blue, peach, mauve and teal.

[`src/highlight/highlight.js`](../src/highlight/highlight.js) emits the six classes, and the Code
component also styles the class names highlight.js and Prism emit, so a project that already runs
one of those gets the theme with no mapping file. See [consuming.md](consuming.md).

## The scale

One base size and one ratio give a closed ladder: `micro`, `small`, `base`, `medium`, `large`,
`huge`, `display`, `mega`. A component asks for `large`, never for `2.1rem`, so retuning the ratio
moves every heading at once. `--ds-size-wall` is the one fluid step, running between `mega` and two
rungs above it on the viewport, because a wall-sized heading at a fixed rem stops being one on a
phone.

Spacing works the same way: one `step`, multiplied into `--ds-space-1` through `--ds-space-8`, so a
band tuned by hand cannot drift a sixteenth of a rem from its neighbour.

`[space]` also holds three layout values the chrome reads: `gutter-col-*`, the clamp between grid
columns, wider than the gutter because columns a gutter apart read as one paragraph; `label-row`,
the fixed height of a ruled label row, so one hairline crosses the sheet; and `title-row`, the row
an opening's title stands on, so the band below it holds still across tabs.

## Adding a theme

Copy [`themes/mono.toml`](../themes/mono.toml), change the values, give it a name matching the
filename and an unused `order`, and run `./check.sh`. There is nothing else to register: the build
globs the directory, and the reference page grows a picker entry.

## Extending a theme

`extends = "<theme>"`, above the first section, lays the file over that theme table by table: it
names only the keys it changes, down to one role of one scheme, plus `meta.name`. The schema and the
floors then judge the merged theme, as if it were whole. A copy would break silently the first time
the schema gains a role; an extension takes the role from its parent. Chains are allowed, cycles
fail.

`ds tokens --themes DIR` loads an app's own themes beside the package's, so one of them can extend
`mono`; a name in both directories fails rather than letting flag order pick.
[`examples/themes/sans.toml`](../examples/themes/sans.toml) is mono with prose in Inter.

## Kotlin

`ds tokens --kotlin --out DIR [--themes DIR] [--package NAME]` writes the themes for
[ds-mobile](../../ds-mobile/CLAUDE.md), package `ds.tokens` by default:
[`src/tokens/kotlin.js`](../src/tokens/kotlin.js). `Tokens.kt` holds the types, generated from
`schema.js`, so a new role reaches Compose with no hand edit; the state tints arrive as each
scheme's `tints`; a `<Name>Theme.kt` per theme holds every scheme, each with its computed `Ground`;
`Themes.kt` lists them in picker order. A rerun removes the files an earlier run generated there and
leaves the rest. Under any other `--package`, an app's, the run writes no `Tokens.kt` and imports
the library's `ds.tokens` types instead.

- **Units**: lengths are written at 100 % density, where a rem is 20 sp or dp, a quarter over the
  browser's 16px, so mono's space step is 7 dp. A px grows with the rem, a 6px radius to 7.5 dp; the
  hairline alone stays as written, one line of the screen. The scale and the space ladder round as
  the CSS does, then take that factor, so both halves keep the same proportions. `COMPOSE_LENGTH` in
  `schema.js` fixes each length's Kotlin type, the same in every theme: `sp` text, `em` tracking,
  `dp` layout, `line` the hairline's dp, and `CssLength` (value and unit) for what Compose has no
  unit for, the `ch` measure and the `vw` gutters. A length a field cannot take, a `vw` hairline,
  fails.
- **What no theme varies**: `DENSITY` in `schema.js`, emitted once as `DensityTokens`: the height of
  a target and of a button at 100 %, the least target and text at any percent, and the range and
  step of the percents an app offers. The web CSS has none of it.
- **Faces**: each `[font]` stack becomes the first family `src/fonts` bundles (`FAMILIES` in
  [`src/fonts/index.js`](../src/fonts/index.js)), or the theme fails. `mono` lists JetBrains Mono
  after Berkeley Mono for this reason.
- **No Compose meaning yet**: the grain, the `SIDED` tokens and the wall step's `9vw`. The grain is
  emitted as written; the sided tokens follow from `Ground`; the wall gives its two bounds.
