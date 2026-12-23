<script>
  /** @type {{ as?: string, bleed?: boolean, children: import('svelte').Snippet }} */
  let { as = 'div', bleed = false, children } = $props();
</script>

<svelte:element this={as} class={['ds-band', bleed && 'ds-band--bleed']}>{@render children()}</svelte:element>

<style>
  /* The inverted strip holds its own pair of colours, so it stays a dark band in both schemes
     instead of flipping to a white slab at dusk. */
  .ds-band {
    background: var(--ds-band);
    color: var(--ds-band-ink);
    padding-block: var(--ds-space-2);
  }

  /* Bleed's rule on the band itself: inside a Bleed the fill would stop a gutter short. */
  .ds-band--bleed {
    width: 100vw;
    margin-inline: calc(50% - 50vw);
    padding-inline: var(--ds-gutter);
  }
</style>
