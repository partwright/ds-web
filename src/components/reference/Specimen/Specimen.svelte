<script>
  /** @type {{ size: string, children: import('svelte').Snippet }} */
  let { size, children } = $props();
</script>

<p class="ds-specimen" style:font-size="var(--ds-size-{size})">{@render children()}</p>

<style>
  /* One line per step of the scale, clipped rather than wrapped, so the steps compare. */
  .ds-specimen {
    line-height: var(--ds-display-leading);
    letter-spacing: var(--ds-display-track);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
