# The style, and what it refuses

## What it is called

The lineage is the **International Typographic Style** - Swiss modernism: a grid, one family, flush
left, no ornament, and hierarchy carried by size and weight rather than by decoration. Museums speak
it today, and two of them are the references here: GES-2 and Garage run huge display type against
hairline rules and flat colour blocks, with no cards, shadows or rounded corners.

Crossed into that is the **spec-sheet register**: monospace, uppercase labels, key/value rows,
numbers left where you can read them. A datasheet, used deliberately.

Neither has any use for a gradient.

## Every sheet

- **One face does the work of three.** A heading is the same family, larger and tracked tighter.
  Where a second face would separate a label from a sentence, weight, uppercase and tracking do it.
- **A hairline, never a card.** Things are divided by a drawn line on a continuous sheet, not by
  floating on a raised rectangle. Radius defaults to zero; a theme may set it, only on what floats
  clear of its surroundings: a control, a code well, a chip. Rounding a cut in a continuous surface
  turns the sheet into a tray of loose tiles.
- **Panels never bleed into each other.** Where two parts with different jobs meet, an edge or a
  change of ground says so. What stays while the rest scrolls, or floats above it, has both.
- **Solid divides, dotted relates.** A solid hairline is an edge between two things. A dotted one is
  a link between them, or a thing not settled: pending, inferred, proposed. Never chosen for looking
  lighter.
- **A mark is on the thing, not on each of its parts.** A container whose every child restates the
  mark stops reading as a mark and starts reading as a texture.
- **One fill.** The accent is a block of colour, at most one large area of it. Everything else is
  ink on paper. On a screen of controls it is the main action, so a selection never wears it.
- **Colour is never the only signal.** Links are underlined; a state is a small square, filled by
  state, beside its word. The monotone theme has no hue to spend.
- **Loud only where it matters.** A tint stands behind a state that needs someone, failed or a
  warning, and behind no other. When every row has a block, none of them is seen.
- **A box round a word means "press me".** So does an underline, and nothing else wears either: a
  state in a border is drawn exactly like a button. What acts answers a touch, what does not sits
  still: a button of text inverts; a row, an icon and a key grow a square of their own ink from the
  finger, deepening once a hold counts. A whole row turned over is too loud for a list tapped all
  day.
- **A label is nearest to what it names.** Beside its content where there is width, in a column that
  does not move between rows: that one vertical edge holds a long page together. Above it where
  there is not, closer to its own control than to the one before.
- **It starts in the warm pair**, the system choosing light or dark. Black and white are offered.
- **Panels are pinned to the bottom**, so blocks holding two words and twenty land on one baseline.
- **Negative leading and tracking above a certain size.** Paragraph spacing reads as a gap there.
- **Highlighting is six roles, not sixteen**: a word the language owns, a thing being named, literal
  text, a number, a comment, punctuation. Weight and slant carry as much of it as colour.

## A sheet that is operated

A reader gives a sheet minutes. Someone operating one gives it seconds, often with one thumb while
doing something else. A screen of controls keeps every rule above and adds these, on any platform.

- **Density is one number**, a percent of normal from 75 to 125 in steps of 5. It multiplies text,
  spacing and targets alike and leaves hairlines alone; at 100 anything tapped is 44 units and
  spacing goes by the theme's step, 7 in mono. Two floors hold at any percent: a target is never
  under 36, text never under 9. An app asks at first run, starting from normal, keeps it in
  settings, and does not read the system's text size. So every screen has to hold at both ends.
- **A narrow sheet changes shape, not spacing.** Where the width runs out at a high density, a row's
  action goes under its text and cells become a dropdown.
- **A screen belongs to what it was opened for.** A form is read as a text, so the text fills it;
  what is needed now and then, a state, a source, an option, waits behind a tap on the thing it
  changes.
- **Long is cut by meaning, not scrolled.** What outgrows a few screens becomes sections with names,
  each done and ticked off alone, and the whole is shown once at the end.
- **Read above, tapped below.** On a phone the top sixth holds the title and the state, and nothing
  to tap but Back. Actions stand in one panel at the bottom: always in reach, never moving, on the
  keyboard when it is open.
- **A button's colour is its role, never its size.** Ink fill is the main action, a raised tone is
  any other, red destroys. Prefer one main action on a screen. A choice is not an action: what is
  selected is bold with a bar.
- **Nothing jumps.** A change of state never moves or resizes what is there. A message takes a place
  kept for it, a button changes its word inside its own box. Focus inks a field's edge, doubled
  inward. Only what is opened by hand, a section or an explanation, or a new density, moves things.
- **Every mistake has a way back.** What can be undone happens at once, and its button becomes Undo
  in the same place. Only what cannot be undone asks first. So whatever a person can add, they can
  open, take out and put back: a missing button breaks this rule as surely as a lost text.
- **An icon comes with its word.** The word may go where space is short and the icon is known; a
  long press, or a resting pointer, then says it. Back and close never need one.
- **On a phone only the main action is a button of text.** A word costs a line's width, so it goes
  to what a person came to the screen to press. Every other is an icon with its name under it. Text
  stays where no icon is honest, and for the yes or no to a question.
- **What removes is a bin, never the word.** At a row's end, in a card beside Save, alone under a
  list: everyone knows the bin, and the word is as wide as the main action, which it is not. Signing
  out, cancelling a download and copying have icons as well known. Only the yes to "remove this?" is
  spelled out.
- **A deletion asks in a card, never in its row.** A card stops the eye, as something that does not
  come back should, and has room for what goes and what stays. Only one that turns into Undo in its
  place skips the card. A question that deletes nothing a person made, such as emptying a cache, may
  be asked in the row.
- **A row's actions are bare icons at its end**, with no word and no box: the row says what they act
  on, and a long press says the name. One that every row shares, a pin or a bin, is never behind a
  tap on the row.
- **The buttons of a screen are cut to one measure.** Every icon button is a square of the same
  size, 48 at normal density, and a button of text is exactly as tall. The name stands under the
  square and never sets its size: one or two short words. What needs more is said in the toast,
  which may be longer than the name.
- **A toolbar's buttons have no border.** The bar is already their panel, with an edge of its own,
  so a box around each only adds lines. The icon stands on the bar's ground, the place to tap stays
  a full square, and a press shows as on any button.
- **A setting says what it does** in one line under its name, and nothing where the name says it.
  The rest unfolds under the row from a "?" that ends that line: a link in the text, not a button
  beside it, which glints once as it comes and then keeps quiet.
- **A setting changes where it stands.** A switch, a choice and a number are controls at the end of
  their own row, one tap. A row unfolds only when there is more to it than one control, such as a
  permission with its state and the buttons that grant and revoke it. A switch's own settings stand
  under it while it is on.
- **Controls at the end of a row share one width**, on every screen: a share of the sheet with a
  floor and a ceiling. Their edges make a column that does not move from row to row. A tick and an
  icon keep their size and the right edge.
- **Up to three options are cells; four, or what is too long for a cell, are a dropdown.** Shut, it
  has an edge and a ground, so it reads as something that opens. Open, it is as wide as its longest
  option inside the sheet's margins, with no lines between them, and shows three and a half rows:
  the half says there is more.
- **Rows by space, groups by line.** A row's own air divides it from the next; one hairline, under
  the label, says where a group starts. Rows have one height while their words keep to a line, and
  one that wraps raises no other.

## What it refuses

Shadows. Gradients. Glass. Animation that is not a state change. A second accent used decoratively.
Filled pills. An icon nobody can name. Anything that would look at home in a SaaS dashboard.

## Why it is a separate project

A style you can only describe is applied inconsistently. Here [`themes/`](../themes) holds the
values, [`src/components/`](../src/components) the vocabulary, the reference page draws every part,
and [`ds lint`](../src/lint/consumer.js) fails any project that quietly does something else. How a
project hangs off it: [consuming.md](consuming.md).
