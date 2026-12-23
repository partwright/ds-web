## What the kit draws

Every feature of the kit once, so a change to it shows here first. Each `##` page is a section of
the file and a [tab](#term:) on a host page; the overview is the one whose sections are numbered
steps.

### A demo beside its prose

::cols::
A demo is a function in the explainer's `demos.js`, keyed in its `DEMOS` table. The page names it on
a line of its own, and the build fails if the table has no such key.

::more code::
::col::
::demo counter::
::end::

### An aside

::aside history::

### A diagram

::diagram build::

### A folder tree

Click a row or Tab to it: the preview beside it changes, and a bold row's name opens the real file,
as `manifest.json` here does.

::tree run::

### Source excerpts

A relative link to a tracked file opens its lines in the dialog, numbered as in the file: see
[`Square`](../src/python/shapes.py#L10-L15), or [the whole file](../src/python/shapes.py). A link to
another page's file, [the code page](code.md), opens its tab.

| Link                                    | Opens                                |
|-----------------------------------------|--------------------------------------|
| [`scaled`](../src/python/shapes.py#L18) | one line of `shapes.py`              |
| [`Shapes.kt`](../src/kotlin/Shapes.kt)  | a Kotlin file, highlighted by suffix |

### Figures

![A gradient](figures/gradient.png "A PNG, inlined as a data URI.") ![Two
squares](figures/squares.svg "An SVG beside it, in a row.")

![Two squares](figures/squares.svg)

### Live HTML

```html live
<p>Rendered in a frame without scripts.</p>
<button class="ds-tag">Themed</button>
```
