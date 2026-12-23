<script>
  /** @typedef {string | import('svelte').Snippet} Slot */
  /**
   * @type {{
   *   wordmark: Slot,
   *   standfirst?: Slot,
   *   colophon?: Slot,
   *   title?: boolean,
   *   held?: boolean,
   *   children?: import('svelte').Snippet,
   * }}
   */
  let { wordmark, standfirst, colophon, title = false, held = false, children } = $props();
</script>

<div class={['ds-opening', title && 'ds-opening--title', held && 'ds-opening--held']}>
  <h1 class="ds-opening__wordmark">
    {#if typeof wordmark === 'function'}{@render wordmark()}{:else}{wordmark}{/if}
  </h1>
  <div class="ds-opening__text">
    {#if standfirst}
      <p class="ds-opening__standfirst">
        {#if typeof standfirst === 'function'}{@render standfirst()}{:else}{standfirst}{/if}
      </p>
    {/if}
    {#if colophon}
      <p class="ds-opening__colophon">
        {#if typeof colophon === 'function'}{@render colophon()}{:else}{colophon}{/if}
      </p>
    {/if}
    {@render children?.()}
  </div>
</div>

<style>
  /* The title plate: a wordmark beside its standfirst, feet aligned. The index's opening takes
     the sheet's leftover height and sits in the middle of it, which is where the air goes. */
  .ds-opening {
    display: grid;
    flex: 1 1 auto;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: end;
    align-content: center;
    gap: var(--ds-space-4) var(--ds-gutter-col);
    padding: calc(var(--ds-gutter) + var(--ds-space-2)) var(--ds-gutter)
      calc(var(--ds-gutter) + var(--ds-space-1));
    container-type: inline-size;
  }

  /* The wall size, capped by its half of the row: a monospace word is as wide as its letters
     times its size, and 8% of the row (cqi) fits ten letters beside the standfirst. */
  .ds-opening__wordmark {
    font-family: var(--ds-font-display);
    /* stylelint-disable-next-line declaration-property-value-allowed-list -- capped by the row it shares, which no token knows */
    font-size: min(var(--ds-size-wall), 8cqi);
    font-weight: var(--ds-weight-strong);
    line-height: var(--ds-display-leading);
    letter-spacing: var(--ds-display-track);
  }

  .ds-opening__text {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-2);
    max-width: var(--ds-measure);
  }

  /* What every project owes, a rung down and muted. */
  .ds-opening__colophon {
    color: var(--ds-muted);
    font-size: var(--ds-size-small);
  }

  .ds-opening__colophon :global(a) {
    color: inherit;
  }

  /* A page's title is a sentence, so a rung down, on the floor of its row. */
  .ds-opening--title {
    flex: 0 0 auto;
    align-content: end;
    padding-block: var(--ds-gutter);
  }

  .ds-opening--title .ds-opening__wordmark {
    font-size: var(--ds-size-display);
    text-wrap: balance;
  }

  /* Monospace sets a standfirst wide; at body size one ran eleven lines. */
  .ds-opening--title .ds-opening__standfirst {
    font-size: var(--ds-size-small);
  }

  @media (max-width: 860px) {
    .ds-opening {
      grid-template-columns: 1fr;
      align-items: start;
    }

    .ds-opening__wordmark {
      font-size: var(--ds-size-wall);
    }
  }

  /* A fixed row, title on its floor, so the band below holds still across tabs whatever the
     standfirst runs to. One column and scrolling below it. */
  @media (min-width: 861px) {
    .ds-opening--held {
      min-height: var(--ds-title-row);
    }
  }
</style>
