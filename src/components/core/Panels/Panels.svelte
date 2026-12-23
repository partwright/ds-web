<script>
  /** @type {{ bleed?: boolean, children: import('svelte').Snippet }} */
  let { bleed = false, children } = $props();
</script>

<div class={['ds-panels', bleed && 'ds-panels--bleed']}>{@render children()}</div>

<style>
  /* Full-bleed blocks divided by hairlines rather than gaps: the sheet stays continuous and the
     division is drawn. No radius in any theme: these do not float, and rounding a cut pulls the
     fill off the rule and leaves a tray of loose tiles. */
  .ds-panels {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    border-block: var(--ds-hairline) solid var(--ds-line);
    overflow: hidden;
  }

  /* Bleed's own rule on the grid itself: a wrapper would inset the hairlines by the gutter. */
  .ds-panels--bleed {
    width: 100vw;
    margin-inline: calc(50% - 50vw);
    padding-inline: var(--ds-gutter);
  }
</style>
