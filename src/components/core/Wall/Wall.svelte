<script>
  /** @type {{ as?: string, children: import('svelte').Snippet }} */
  let { as = 'h1', children } = $props();
</script>

<svelte:element this={as} class="ds-wall">{@render children()}</svelte:element>

<style>
  /* Wall-sized. Negative tracking and leading under one: a paragraph face's spacing reads as a
     gap at this size, and the heading stops being one object. */
  .ds-wall {
    font-family: var(--ds-font-display);
    font-size: var(--ds-size-wall);
    font-weight: var(--ds-weight-label);
    line-height: var(--ds-display-leading);
    letter-spacing: var(--ds-display-track);
    text-transform: uppercase;
  }
</style>
