<script module>
  /** Which columns may wrap: only the last (a table of names), or every one (a table of prose). */
  export const LABELS = Object.freeze(['last', 'all']);
</script>

<script>
  /**
   * Heads are plain text, since each also labels its cells on a phone; cells are
   * already-rendered inline HTML.
   * @type {{
   *   head: string[],
   *   rows: string[][],
   *   labels?: 'last' | 'all',
   *   compact?: boolean,
   * }}
   */
  let { head, rows, labels = 'last', compact = false } = $props();
</script>

<div
  class={[
    'ds-table',
    compact ? 'ds-table--compact' : labels === 'last' && 'ds-table--labels',
    !compact && head.length === 2 && 'ds-table--pair',
  ]}
>
  <table>
    <thead>
      <tr>
        {#each head as cell, i (i)}
          <th>{cell}</th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each rows as row, r (r)}
        <tr>
          {#each row as cell, i (i)}
            <!-- eslint-disable-next-line svelte/no-at-html-tags -- rendered by the Markdown pipeline at build time, never from input -->
            <td data-label={compact ? undefined : (head[i] ?? '')}>{@html cell}</td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .ds-table table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--ds-size-small);
  }

  /* Lines divide the rows and none fences the table: under a dialog's bar or a heading's rule a
     line over the head was a second separator. */
  .ds-table :is(th, td) {
    padding: var(--ds-space-1) var(--ds-space-2) var(--ds-space-1) 0;
    text-align: left;
    vertical-align: top;
  }

  /* A digest or an address in a cell breaks anywhere: it has no space, and an unbroken one would
     size its column past the screen. A compact table scrolls instead, below. */
  .ds-table td {
    border-top: var(--ds-hairline) solid var(--ds-line-soft);
    overflow-wrap: anywhere;
  }

  .ds-table th {
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    text-transform: uppercase;
    color: var(--ds-muted);
  }

  .ds-table td:first-child {
    font-weight: var(--ds-weight-label);
  }

  /* Tables of names: every column but the last keeps to one line, the last takes the rest. */
  @media (min-width: 40rem) {
    .ds-table--labels :is(th, td):not(:last-child) {
      width: 1%;
      white-space: nowrap;
    }
  }

  /* A phone has no room for three columns of prose: each row stacks, every cell labelled. */
  @media (max-width: 40rem) {
    .ds-table:not(.ds-table--compact) thead {
      display: none;
    }

    .ds-table:not(.ds-table--compact) :is(table, tbody, tr, td) {
      display: block;
    }

    .ds-table:not(.ds-table--compact) tr {
      padding-block: var(--ds-space-2);
      border-top: var(--ds-hairline) solid var(--ds-line);
    }

    .ds-table:not(.ds-table--compact) td {
      padding: 0;
      border: 0;
    }

    .ds-table:not(.ds-table--compact) tr:first-child {
      padding-block-start: 0;
      border-top: 0;
    }

    .ds-table:not(.ds-table--compact) td + td::before {
      content: attr(data-label) " · ";
      color: var(--ds-muted);
    }

    /* Two columns are a name and what it is: one line, the head's word for it left out. */
    .ds-table.ds-table--pair td {
      display: inline;
    }

    .ds-table.ds-table--pair td + td::before {
      content: " — ";
    }
  }

  /* A file's rows, in a dialog or a tree preview: data, not prose, so it scrolls rather than
     stacks and every cell keeps to one line. */
  .ds-table--compact {
    overflow-x: auto;
  }

  .ds-table--compact table {
    width: auto;
  }

  .ds-table--compact :is(th, td) {
    padding: 0 var(--ds-space-2) 0 0;
    border-top: 0;
    border-bottom: var(--ds-hairline) solid var(--ds-line-soft);
    white-space: nowrap;
  }

  .ds-table--compact th {
    font-size: inherit;
    letter-spacing: normal;
    text-transform: none;
    color: inherit;
  }

  .ds-table--compact td:first-child {
    font-weight: inherit;
  }
</style>
