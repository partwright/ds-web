<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<span class="ds-quantity">{@render children()}</span>

<style>
  /* A measurement a shade back from the prose round it, so a paragraph of numbers still reads as
     words: the next step of the ink ladder, which the contrast floors already hold. */
  .ds-quantity {
    color: var(--ds-muted);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
</style>
