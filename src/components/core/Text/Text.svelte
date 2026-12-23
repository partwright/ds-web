<script>
  /** @type {{ as?: string, children: import('svelte').Snippet }} */
  let { as = 'span', children } = $props();
</script>

<svelte:element this={as} class="ds-text">{@render children()}</svelte:element>

<style>
  .ds-text {
    color: var(--ds-muted);
  }
</style>
