<script>
  /**
   * A demo's mount point: the page's demo script draws into every `[data-demo]` by name. The
   * shared controls are the ds-demo__* parts, styled here for elements the script makes at
   * runtime; the Demo* components draw the same markup on the server. `ruled` sets the demo off
   * with a rule, as a section of the sheet rather than a card.
   * @type {{ name: string, ruled?: boolean, children?: import('svelte').Snippet }}
   */
  let { name, ruled = false, children } = $props();
</script>

<div class={['ds-demo', ruled && 'ds-demo--ruled']} data-demo={name}>{@render children?.()}</div>

<style>
  .ds-demo {
    display: grid;
    gap: var(--ds-space-2);
    align-content: start;
    font-size: var(--ds-size-small);
  }

  .ds-demo > :global(*) {
    min-width: 0;
  }

  .ds-demo--ruled {
    gap: var(--ds-space-3);
    padding-block-start: var(--ds-space-2);
    border-top: var(--ds-hairline) solid var(--ds-text);
  }

  .ds-demo :global(input[type="range"]),
  .ds-demo :global(input[type="checkbox"]) {
    accent-color: var(--ds-accent);
  }

  /* Label's typography: a demo's title is a caption over it, never a heading in the outline. */
  .ds-demo :global(.ds-demo__title) {
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    line-height: 1.3;
    text-transform: uppercase;
    color: var(--ds-muted);
  }

  .ds-demo :global(.ds-demo__note) {
    color: var(--ds-muted);
  }

  /* --- chips: Tag's look, from Tag; a label-sized tag is too small a target for a finger */

  .ds-demo :global(.ds-demo__chips) {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-1);
  }

  .ds-demo :global(.ds-demo__chips > button) {
    padding: var(--ds-space-1) var(--ds-space-2);
  }

  /* --- slider and switch ------------------------------------------------- */

  .ds-demo :global(.ds-demo__slider) {
    display: grid;
    grid-template-columns: calc(8 * var(--ds-size-base)) minmax(0, 1fr) 4ch;
    gap: var(--ds-space-2);
    align-items: center;
  }

  .ds-demo :global(.ds-demo__slider input) {
    width: 100%;
  }

  .ds-demo :global(.ds-demo__slider output) {
    font-family: var(--ds-font-mono);
    text-align: right;
  }

  .ds-demo :global(.ds-demo__switch) {
    display: flex;
    align-items: center;
    gap: var(--ds-space-1);
    width: max-content;
  }

  /* --- bars: a word, its share as a bar, the share as a number ------------ */

  .ds-demo :global(.ds-demo__bars) {
    display: grid;
    grid-template-columns: max-content 1fr 4ch;
    gap: var(--ds-space-1) var(--ds-space-2);
    align-items: center;
  }

  .ds-demo :global(.ds-demo__bar) {
    height: var(--ds-space-3);
    background: var(--ds-accent);
  }

  .ds-demo :global(.ds-demo__pct) {
    color: var(--ds-muted);
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  /* --- stack: who or what on the left, its text beside it ---------------- */

  .ds-demo :global(.ds-demo__stack) {
    display: grid;
    gap: var(--ds-space-1);
  }

  .ds-demo :global(.ds-demo__row) {
    display: grid;
    grid-template-columns: minmax(0, calc(13 * var(--ds-size-base))) 1fr;
    gap: 0 var(--ds-space-3);
    padding: var(--ds-space-1) var(--ds-space-2);
    border: var(--ds-hairline) solid var(--ds-line);
  }

  /* On a phone the text drops under its name. */
  @media (max-width: 40rem) {
    .ds-demo :global(.ds-demo__row) {
      grid-template-columns: 1fr;
    }
  }

  /* A block of blocks: the frame the stack's rows wear, its own rows dashed so the nesting reads
     without an indent. */
  .ds-demo :global(.ds-demo__group) {
    display: grid;
    gap: var(--ds-space-1);
    padding: var(--ds-space-1) var(--ds-space-2) var(--ds-space-2);
    border: var(--ds-hairline) solid var(--ds-line);
  }

  .ds-demo :global(.ds-demo__group > b) {
    font-weight: var(--ds-weight-strong);
  }

  .ds-demo :global(.ds-demo__group .ds-demo__row) {
    border-style: dashed;
  }

  /* Who speaks: a tint of ground and border per voice, inner rows taking their group's border. */
  .ds-demo :global(.is-voice-1) {
    border-color: var(--ds-voice-1-line);
    background: var(--ds-voice-1-ground);
  }

  .ds-demo :global(.ds-demo__group.is-voice-1 .ds-demo__row) {
    border-color: var(--ds-voice-1-line);
  }

  .ds-demo :global(.is-voice-2) {
    border-color: var(--ds-voice-2-line);
    background: var(--ds-voice-2-ground);
  }

  .ds-demo :global(.ds-demo__group.is-voice-2 .ds-demo__row) {
    border-color: var(--ds-voice-2-line);
  }

  .ds-demo :global(.is-voice-3) {
    border-color: var(--ds-voice-3-line);
    background: var(--ds-voice-3-ground);
  }

  .ds-demo :global(.ds-demo__group.is-voice-3 .ds-demo__row) {
    border-color: var(--ds-voice-3-line);
  }

  .ds-demo :global(.is-voice-4) {
    border-color: var(--ds-voice-4-line);
    background: var(--ds-voice-4-ground);
  }

  .ds-demo :global(.ds-demo__group.is-voice-4 .ds-demo__row) {
    border-color: var(--ds-voice-4-line);
  }

  .ds-demo :global(.ds-demo__row > b) {
    font-weight: var(--ds-weight-strong);
  }

  .ds-demo :global(.ds-demo__row > span),
  .ds-demo :global(.ds-demo__row.is-system) {
    color: var(--ds-muted);
  }

  .ds-demo :global(.ds-demo__row.is-off) {
    border-color: var(--ds-line-soft);
    color: var(--ds-muted);
  }

  .ds-demo :global(.ds-demo__row.is-off > b) {
    font-weight: var(--ds-weight-text);
    text-decoration: line-through;
  }

  /* --- readout: Code's block face, tall enough for its longest text so the page holds still */

  .ds-demo :global(.ds-demo__readout) {
    min-height: 4lh;
  }

  /* --- matrix: a small numeric table, a changed cell ringed --------------- */

  .ds-demo :global(.ds-demo__matrix) {
    width: 100%;
    border-collapse: collapse;
    font-family: var(--ds-font-mono);
    font-size: var(--ds-size-micro);
  }

  .ds-demo :global(.ds-demo__matrix :is(td, th)) {
    padding: 0 var(--ds-space-1);
    border: var(--ds-hairline) solid var(--ds-line);
    text-align: center;
  }

  .ds-demo :global(.ds-demo__matrix th) {
    font-weight: var(--ds-weight-text);
    color: var(--ds-muted);
  }

  .ds-demo :global(.ds-demo__matrix td.is-changed) {
    outline: var(--ds-dot) solid var(--ds-warn);
    outline-offset: calc(-1 * var(--ds-dot));
  }
</style>
