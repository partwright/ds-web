<script>
  /** @type {{ columns: import('svelte').Snippet[] }} */
  let { columns } = $props();
</script>

<div class="ds-cols">
  {#each columns as column, i (i)}
    <div class="ds-cols__col">{@render column()}</div>
  {/each}
</div>

<style>
  /* Two halves side by side where both fit a readable line, stacked below that. */
  .ds-cols {
    display: grid;
    gap: var(--ds-space-4) var(--ds-space-8);
  }

  @media (min-width: 60rem) {
    .ds-cols {
      grid-template-columns: 1fr 1fr;
    }
  }

  .ds-cols__col {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .ds-cols__col > :global(*) + :global(*) {
    margin-block-start: var(--ds-space-3);
  }

  /* More-links sit at a column's foot, so links beside a taller column line up. */
  .ds-cols__col > :global(.ds-more-links:last-child) {
    margin-block-start: auto;
    padding-block-start: var(--ds-space-3);
  }

  .ds-cols__col > :global(h3:first-child) {
    margin-block-start: 0;
  }
</style>
