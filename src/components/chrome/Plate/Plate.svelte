<script>
  /** @typedef {string | import('svelte').Snippet} Slot */
  /** @type {{ start?: Slot, middle?: Slot, end?: Slot }} */
  let { start, middle, end } = $props();
</script>

<footer class="ds-plate">
  {#each [start, middle, end] as slot, i (i)}
    <span class={['ds-plate__slot', !slot && 'ds-plate__slot--blank']}>
      {#if typeof slot === 'function'}{@render slot()}{:else}{slot}{/if}
    </span>
  {/each}
</footer>

<style>
  /* The masthead's three slots at the foot of the sheet, pinned there by the column's free
     space; muted, and at text weight so it reads as an imprint, not a heading. */
  .ds-plate {
    display: grid;
    grid-template-columns: 1fr minmax(0, auto) 1fr;
    align-items: baseline;
    gap: var(--ds-space-2) var(--ds-space-3);
    margin-top: auto;
    padding: var(--ds-space-2) var(--ds-gutter);
    border-top: var(--ds-hairline) solid var(--ds-line);
    color: var(--ds-muted);
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-text);
    letter-spacing: var(--ds-label-track);
    text-transform: uppercase;
  }

  .ds-plate__slot:nth-child(1) {
    justify-self: start;
  }

  .ds-plate__slot:nth-child(2) {
    justify-self: center;
    text-align: center;
  }

  .ds-plate__slot:nth-child(3) {
    justify-self: end;
    text-align: right;
  }

  .ds-plate__slot--blank {
    visibility: hidden;
  }

  .ds-plate :global(a) {
    color: inherit;
    text-decoration-thickness: var(--ds-hairline);
    text-underline-offset: 0.2em;
  }

  .ds-plate :global(a:hover),
  .ds-plate :global(a:focus-visible) {
    background: var(--ds-text);
    color: var(--ds-bg);
    text-decoration: none;
  }

  @media (max-width: 720px) {
    .ds-plate {
      grid-template-columns: 1fr auto;
    }

    .ds-plate__slot:nth-child(2) {
      display: none;
    }
  }
</style>
