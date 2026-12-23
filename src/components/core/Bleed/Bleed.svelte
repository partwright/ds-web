<script>
  /** @type {{ as?: string, children: import('svelte').Snippet }} */
  let { as = 'div', children } = $props();
</script>

<svelte:element this={as} class="ds-bleed">{@render children()}</svelte:element>

<style>
  /* Escapes the sheet to the full viewport, for blocks that must touch both edges to read as
     blocks. `width: 100%` only fills the parent, which is the thing being escaped; the negative
     margin is what works from inside a max-width column. */
  .ds-bleed {
    width: 100vw;
    margin-inline: calc(50% - 50vw);
    padding-inline: var(--ds-gutter);
  }
</style>
