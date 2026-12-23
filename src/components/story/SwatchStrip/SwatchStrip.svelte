<script>
  /**
   * A work's own palette as a row of chips, the colours it is drawn in. The colours are the
   * work's data, not the system's, so they arrive as `#rrggbb` and sit inline.
   * @type {{ colours: string[] }}
   */
  let { colours } = $props();
</script>

<div class="ds-swatch-strip" aria-hidden="true">
  {#each colours as colour, i (i)}
    <i class="ds-swatch-strip__chip" style="background: {colour}"></i>
  {/each}
</div>

<style>
  .ds-swatch-strip {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-1);
  }

  /* A hairline frame on each chip, so a chip the colour of the page still shows. */
  .ds-swatch-strip__chip {
    width: var(--ds-space-4);
    height: var(--ds-space-4);
    border: var(--ds-hairline) solid var(--ds-line);
  }
</style>
