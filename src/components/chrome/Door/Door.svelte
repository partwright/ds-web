<script>
  /** @type {{ word: string, label: string, overlay?: boolean }} */
  let { word, label, overlay = false } = $props();
</script>

<!-- A domain's public face, or with `overlay` the index's joke: two presses of Escape with
     nothing to escape from show it for a moment (src/client/door.js). -->
<div
  class={['ds-door', overlay && 'ds-door--overlay']}
  data-ds-door={overlay ? 'escape' : undefined}
  role={overlay ? 'presentation' : undefined}
  hidden={overlay || undefined}
>
  <span class="ds-door__word">{word}</span>
  <span class="ds-door__label">{label}</span>
</div>

<style>
  /* The wall without its sheet: the band's pair of colours, a word and its label. */
  .ds-door {
    display: grid;
    align-content: center;
    justify-items: center;
    gap: var(--ds-space-3);
    min-height: 100dvh;
    padding: var(--ds-gutter);
    background: var(--ds-band);
    color: var(--ds-band-ink);
    font-family: var(--ds-font-sans);
  }

  .ds-door[hidden] {
    display: none;
  }

  /* 10vw fits "cancelling..." with its tracking on a phone. */
  .ds-door__word {
    /* stylelint-disable-next-line declaration-property-value-allowed-list -- the word fills the viewport; no step of the scale is that fluid */
    font-size: max(10vw, var(--ds-size-large));
    font-weight: var(--ds-weight-text);
    letter-spacing: var(--ds-label-track);
    text-indent: var(--ds-label-track);
    line-height: 1;
    text-align: center;
    text-wrap: balance;
  }

  .ds-door__label {
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    text-transform: uppercase;
  }

  /* Over the whole page, three letters wide enough to fill it; a click gives the page back. */
  .ds-door--overlay {
    position: fixed;
    inset: 0;
    z-index: 10;
    cursor: pointer;
  }

  .ds-door--overlay .ds-door__word {
    /* stylelint-disable-next-line declaration-property-value-allowed-list -- the word fills the viewport; no step of the scale is that fluid */
    font-size: max(22vw, var(--ds-size-mega));
  }
</style>
