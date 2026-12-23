<script>
  /**
   * The word a definition hangs on, as inline HTML, so a term keeps its emphasis; `tail` is the
   * closing punctuation that must not start a line. The definition is the children, shown by
   * client/hint.js.
   * @type {{ word: string, tail?: string, label?: string, children: import('svelte').Snippet }}
   */
  let { word, tail = '', label = 'What it means', children } = $props();
  const uid = $props.id();
  const id = `ds-hint-${uid}`;
</script>

<!-- One line: whitespace between the parts would let the mark wrap onto a line alone. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -- inline HTML the caller escaped -->
<span class="ds-hint">{@html word}&nbsp;<button class="ds-hint__mark" type="button" data-ds-hint={id} aria-expanded="false" aria-label={label}>?</button><span class="ds-hint__card" {id} popover="manual">{@render children()}</span>{@html tail}</span>

<style>
  /* The last word, the mark and closing punctuation stay on one line. */
  .ds-hint {
    white-space: nowrap;
  }

  .ds-hint__mark {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.6em;
    height: 1.6em;
    padding: 0;
    border: var(--ds-hairline) solid var(--ds-faint);
    border-radius: 50%;
    background: transparent;
    color: var(--ds-muted);
    font-size: calc(var(--ds-label-size) * 0.7);
    font-weight: var(--ds-weight-label);
    line-height: 1;
    vertical-align: 0.3em;
  }

  /* A fingertip needs more than the mark; a mouse hovering this far off would open cards for
     words it is only passing. */
  @media (pointer: coarse) {
    .ds-hint__mark::after {
      content: '';
      position: absolute;
      inset: -2.2em;
    }
  }

  .ds-hint__mark:hover,
  .ds-hint__mark:focus-visible {
    border-color: var(--ds-text);
    color: var(--ds-text);
  }

  /* Floats clear of the sheet, so it takes the radius. Placed by hint.js. No `display`: it
     would override the hiding of a closed popover. */
  .ds-hint__card {
    position: absolute;
    inset: auto;
    margin: 0;
    max-inline-size: min(40ch, calc(100vw - 2 * var(--ds-space-3)));
    padding: var(--ds-space-2) var(--ds-space-3);
    border: var(--ds-hairline) solid var(--ds-line);
    border-radius: var(--ds-radius);
    background: var(--ds-surface);
    color: var(--ds-text);
    font-size: var(--ds-size-small);
    font-weight: var(--ds-weight-text);
    white-space: normal;
  }
</style>
