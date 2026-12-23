<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<div class="ds-specimens">{@render children()}</div>

<style>
  /* The stack of specimens. Its sections take Index's min-width rule for the same reason: the
     code well otherwise sets the column's width for every section above it. */
  .ds-specimens {
    display: grid;
    gap: var(--ds-space-8);
    padding-block: var(--ds-space-6);
  }

  .ds-specimens > :global(*) {
    min-width: 0;
  }

  /* A section's label, then its specimen, a step apart. */
  .ds-specimens > :global(* > * + *) {
    margin-block-start: var(--ds-space-3);
  }
</style>
