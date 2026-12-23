<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<ul class="ds-swatches">{@render children()}</ul>

<style>
  .ds-swatches {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
    gap: var(--ds-space-2);
  }
</style>
