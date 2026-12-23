<script>
  /**
   * The first column heads each row; a `changed` cell is ringed.
   * @type {{ head: string[], rows: Array<{ label: string, cells: Array<{ value: string, changed?: boolean }> }> }}
   */
  let { head, rows } = $props();
</script>

<table class="ds-demo__matrix">
  <thead>
    <tr><th></th>{#each head as cell, i (i)}<th>{cell}</th>{/each}</tr>
  </thead>
  <tbody>
    {#each rows as row (row.label)}
      <tr>
        <th>{row.label}</th>
        {#each row.cells as cell, i (i)}<td class={[cell.changed && 'is-changed']}>{cell.value}</td>{/each}
      </tr>
    {/each}
  </tbody>
</table>
