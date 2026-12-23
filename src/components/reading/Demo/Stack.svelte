<script module>
  /** A row's state: the system's own turn, or one switched off. */
  export const ROW_STATES = Object.freeze(['system', 'off']);

  /** @typedef {{ who: string, text: string, state?: 'system' | 'off', voice?: 1 | 2 | 3 | 4 }} Row */
</script>

<script>
  /**
   * A row with `rows` is a group: a block named by `who` holding blocks of its own.
   * @type {{ rows: Array<Row | { who: string, rows: Row[], voice?: 1 | 2 | 3 | 4 }> }}
   */
  let { rows } = $props();
</script>

{#snippet line(/** @type {Row} */ row)}
  <div class={['ds-demo__row', row.state && `is-${row.state}`, row.voice && `is-voice-${row.voice}`]}><b>{row.who}</b><span>{row.text}</span></div>
{/snippet}

<div class="ds-demo__stack">
  {#each rows as row, i (i)}
    {#if 'rows' in row}
      <div class={['ds-demo__group', row.voice && `is-voice-${row.voice}`]}>
        <b>{row.who}</b>
        <div class="ds-demo__stack">
          {#each row.rows as inner, j (j)}
            {@render line(inner)}
          {/each}
        </div>
      </div>
    {:else}
      {@render line(row)}
    {/if}
  {/each}
</div>
