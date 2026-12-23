<script>
  /**
   * `share` is a fraction of one.
   * @type {{ bars: Array<{ label: string, share: number }> }}
   */
  let { bars } = $props();
</script>

<div class="ds-demo__bars">
  {#each bars as bar (bar.label)}
    <span>{bar.label}</span>
    <div class="ds-demo__bar" style:width="{(bar.share * 100).toFixed(1)}%"></div>
    <span class="ds-demo__pct">{Math.round(bar.share * 100)}%</span>
  {/each}
</div>
