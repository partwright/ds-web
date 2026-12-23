<script>
  import FileChip from '../FileChip/FileChip.svelte';
  import Table from '../Table/Table.svelte';
  import { GUIDES, guides, selectable } from './guides.js';

  /** @typedef {import('../../../types.js').TreeRow} TreeRow */

  /**
   * A folder tree written by hand, a trimmed preview beside it: the contract between stages, not
   * whatever one run left on disk. A row with a `why` or a `sample` is selectable; `open` names
   * the dialog entry its preview's name opens, `title` replaces the name outright.
   * Words arrive as inline HTML the Markdown pipeline rendered.
   * @type {{ name: string, rows: TreeRow[] }}
   */
  let { name, rows } = $props();
</script>

<div class="ds-tree" data-ds-tree={name}>
  <ul class="ds-tree__rows">
    {#each rows as row, i (i)}
      <!-- A row with a preview takes focus, so Tab walks the previews as a click does. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <li
        class={[
          'ds-tree__row',
          row.name.endsWith('/') && 'is-dir',
          row.muted && 'is-muted',
          row.open && 'is-read',
          row.default && 'is-default',
        ]}
        data-i={i}
        tabindex={selectable(row) ? 0 : undefined}
      >
        <span class="ds-tree__guides"
          >{#each guides(rows, i) as guide, g (g)}<span
              class={['ds-tree__g', guide !== GUIDES.NONE && `ds-tree__g--${guide}`]}
            ></span>{/each}</span
        >
        <span class="ds-tree__name">{row.name}</span>
        <span class="ds-tree__kind">{row.kind ?? ''}</span>
        <span class="ds-tree__size">{row.size ?? ''}</span>
      </li>
    {/each}
  </ul>
  <div class="ds-tree__pane">
    {#each rows as row, i (i)}
      {#if selectable(row)}
        <!-- eslint-disable svelte/no-at-html-tags -- rendered by the Markdown pipeline or the highlighter at build time, never from input -->
        <div class={['ds-tree__pv', row.default && 'is-default']} data-i={i}>
          <div class="ds-tree__pv-name">
            {#if row.title}{@html row.title}{:else if row.open}<FileChip
                name={row.name}
                entry={row.open}
                code={false}
              />{:else}{row.name}{/if}
          </div>
          {#if row.why}
            <div class="ds-tree__pv-why">{@html row.why}</div>
          {/if}
          {#if row.sample && 'table' in row.sample}
            <Table head={row.sample.table.head} rows={row.sample.table.rows} compact />
          {:else if row.sample && 'code' in row.sample}
            <pre><code>{@html row.sample.code}</code></pre>
          {:else if row.sample}
            <pre><code>{row.sample.text}</code></pre>
          {/if}
        </div>
        <!-- eslint-enable svelte/no-at-html-tags -->
      {/if}
    {/each}
  </div>
</div>

<style>
  /* Previews share one grid cell and only toggle visibility: the pane is as tall as the tallest,
     so nothing jumps when the selection moves. */
  .ds-tree {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: var(--ds-space-2) var(--ds-space-4);
    font-size: var(--ds-size-small);
  }

  @media (max-width: 40rem) {
    .ds-tree {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .ds-tree__rows {
    margin: 0;
    padding: 0;
    list-style: none;
    font-family: var(--ds-font-mono);
  }

  .ds-tree__rows > li + li {
    margin: 0;
  }

  /* The focus bar's room is kept on every row, so focusing one moves nothing. */
  .ds-tree__row {
    display: flex;
    align-items: center;
    gap: var(--ds-space-2);
    padding-inline: var(--ds-space-1);
    border-inline-start: var(--ds-dot) solid transparent;
    line-height: 1.8;
    white-space: nowrap;
    outline: none;
  }

  .ds-tree__row[tabindex] {
    cursor: pointer;
  }

  .ds-tree__row:global(.is-selected) {
    background: var(--ds-surface-hover);
  }

  .ds-tree__row[tabindex]:focus-visible {
    border-inline-start-color: var(--ds-text);
  }

  /* Guides are borders, not box-drawing glyphs, whose widths vary by face. */
  .ds-tree__guides {
    display: flex;
    align-self: stretch;
  }

  .ds-tree__g {
    position: relative;
    width: 1.1em;
  }

  .ds-tree__g--pipe::before,
  .ds-tree__g--tee::before,
  .ds-tree__g--end::before {
    position: absolute;
    inset-block: 0;
    left: 0.4em;
    border-left: var(--ds-hairline) solid var(--ds-line);
    content: "";
  }

  .ds-tree__g--end::before {
    bottom: 50%;
  }

  .ds-tree__g--tee::after,
  .ds-tree__g--end::after {
    position: absolute;
    top: 50%;
    right: 0;
    left: 0.4em;
    border-top: var(--ds-hairline) solid var(--ds-line);
    content: "";
  }

  .ds-tree__name {
    flex: 1;
  }

  .ds-tree__row.is-dir .ds-tree__name,
  .ds-tree__kind,
  .ds-tree__size {
    color: var(--ds-muted);
  }

  .ds-tree__row.is-muted .ds-tree__name {
    color: var(--ds-muted);
    font-style: italic;
  }

  .ds-tree__row.is-read .ds-tree__name {
    font-weight: var(--ds-weight-strong);
  }

  .ds-tree__size {
    min-width: 6ch;
    text-align: right;
  }

  /* Dotted, because the preview relates to its row rather than being divided from it; drawn from
     the dot tokens, never a dotted border. */
  .ds-tree__pane {
    display: grid;
    min-width: 0;
    padding-inline-start: var(--ds-space-3);
    /* stylelint-disable-next-line function-disallowed-list -- CLAUDE.md: dots come from --ds-dot and --ds-dot-pitch */
    background-image: radial-gradient(circle closest-side, var(--ds-line) 98%, transparent);
    background-size: var(--ds-dot) var(--ds-dot-pitch);
    background-repeat: repeat-y;
  }

  .ds-tree__pv {
    grid-area: 1 / 1;
    min-width: 0;
    visibility: hidden;
  }

  .ds-tree__pv:global(.is-shown) {
    visibility: visible;
  }

  .ds-tree__pv-name {
    font-family: var(--ds-font-mono);
    font-weight: var(--ds-weight-strong);
  }

  .ds-tree__pv-why {
    margin-block: var(--ds-space-1) var(--ds-space-2);
    padding-block-end: var(--ds-space-2);
    /* stylelint-disable-next-line function-disallowed-list -- CLAUDE.md: dots come from --ds-dot and --ds-dot-pitch */
    background-image: radial-gradient(circle closest-side, var(--ds-line) 98%, transparent);
    background-size: var(--ds-dot-pitch) var(--ds-dot);
    background-position: left bottom;
    background-repeat: repeat-x;
  }

  .ds-tree__pv pre {
    margin: 0;
    overflow-x: auto;
    font-family: var(--ds-font-mono);
    font-size: var(--ds-size-micro);
    white-space: pre;
  }
</style>
