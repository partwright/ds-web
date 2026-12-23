<script>
  /** @type {{ as?: string, children: import('svelte').Snippet }} */
  let { as = 'h2', children } = $props();
</script>

<svelte:element this={as} class="ds-title">{@render children()}</svelte:element>

<style>
  .ds-title {
    font-family: var(--ds-font-display);
    font-size: var(--ds-size-large);
    font-weight: var(--ds-weight-strong);
    line-height: 1.15;
    letter-spacing: var(--ds-display-track);
  }
</style>
