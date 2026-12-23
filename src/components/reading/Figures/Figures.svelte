<script>
  /** @type {{ row?: boolean, children: import('svelte').Snippet }} */
  let { row = false, children } = $props();
</script>

<div class={['ds-figures', row && 'ds-figures--row']}>
  {@render children()}
</div>

<style>
  /* A paragraph of images: one is full measure, several share a row and stack on a phone. The
     measure is the enclosing Section's. */
  .ds-figures {
    display: flex;
    gap: var(--ds-space-3);
    max-width: var(--section-measure, var(--ds-measure));
  }

  @media (max-width: 40rem) {
    .ds-figures--row {
      flex-direction: column;
    }

    .ds-figures--row > :global(.ds-figure) {
      flex: none;
    }
  }
</style>
