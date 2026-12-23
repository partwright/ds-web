<script>
  /** @type {{ as?: string, children: import('svelte').Snippet }} */
  let { as = 'div', children } = $props();
</script>

<svelte:element this={as} class="ds-sheet">{@render children()}</svelte:element>

<style>
  /* One column, one left edge down the whole page. Every band, strip and grid starts on the
     gutter, which is the single thing holding the sheet together once the content stops being
     regular. */
  /* The width is stated because a sheet inside a flex column (Page's) with auto margins would
     otherwise shrink to fit its content, and a diagram's or a snippet's minimum then pushes it
     off a phone's screen. */
  .ds-sheet {
    width: 100%;
    max-width: var(--ds-sheet-max);
    margin-inline: auto;
    padding-inline: var(--ds-gutter);
  }
</style>
