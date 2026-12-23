<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<div class="ds-deck">{@render children()}</div>

<style>
  /* A console's column: sections one step apart, so a screen holds the state and the controls
     together. */
  .ds-deck {
    display: grid;
    gap: var(--ds-space-3);
    padding-block: var(--ds-space-3) var(--ds-space-6);
  }

  .ds-deck > :global(*) {
    min-width: 0;
  }
</style>
