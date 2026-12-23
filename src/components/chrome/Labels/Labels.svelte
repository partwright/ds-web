<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<ul class="ds-labels">
  {@render children()}
</ul>

<style>
  /* Wall labels. The rules are painted on the list, not per label, so one hairline crosses the
     sheet however many labels the last row holds; that holds only while every row is exactly
     --ds-label-row tall. A column is at least 28ch, about three short lines of a description. */
  .ds-labels {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(28ch, 1fr));
    grid-auto-rows: var(--ds-label-row);
    column-gap: var(--ds-gutter-col);
    row-gap: 0;
    /* stylelint-disable-next-line function-disallowed-list -- a per-label border stops where a short last row does; painted on the list, the rule crosses the sheet */
    background-image: repeating-linear-gradient(
      to bottom,
      var(--ds-line) 0 var(--ds-hairline),
      transparent var(--ds-hairline) var(--ds-label-row)
    );
  }
</style>
