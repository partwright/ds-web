<script>
  /** @type {{ as?: string, loud?: boolean, children: import('svelte').Snippet }} */
  let { as = 'span', loud = false, children } = $props();
</script>

<svelte:element this={as} class={['ds-label', loud && 'ds-label--loud']}>{@render children()}</svelte:element>

<style>
  /* Every small uppercase run is this one rule - masthead, panel heading, index key, caption -
     so they read as one element. */
  .ds-label {
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    line-height: 1.3;
    text-transform: uppercase;
    color: var(--ds-muted);
  }

  .ds-label--loud {
    color: inherit;
  }

  /* A link in a label is Markdown's or a caller's, unclassed: it keeps the label's ink and is
     told apart by its underline, as in Prose. */
  .ds-label :global(a:not([class])) {
    color: inherit;
    text-decoration-thickness: var(--ds-hairline);
    text-underline-offset: 0.2em;
  }
</style>
