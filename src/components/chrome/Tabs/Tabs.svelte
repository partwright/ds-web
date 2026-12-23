<script module>
  /** @type {ReadonlyArray<readonly [number, string]>} */
  const NUMERALS = Object.freeze([
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ]);

  /**
   * A section's number, the way a catalogue numbers its rooms.
   * @param {number} n from 1
   * @returns {string}
   */
  export function roman(n) {
    let out = '';
    for (const [value, numeral] of NUMERALS) {
      for (; n >= value; n -= value) out += numeral;
    }
    return out;
  }
</script>

<script>
  import Tag from '../../core/Tag/Tag.svelte';

  /**
   * @type {{
   *   tabs: Array<{ id: string, label: string }>,
   *   label: string,
   *   current?: number,
   *   nested?: boolean,
   *   end?: import('svelte').Snippet,
   * }}
   */
  let { tabs, label, current = 0, nested = false, end } = $props();
</script>

<!-- Links, so a tab works as a plain anchor without the script; src/client/tabs.js takes the
     click, opens the panel whose id is the tab's and keeps the hash in step. A `nested` strip is
     the second level inside a tab's panel: a row of chips, another kind of control, since two
     ruled strips stacked read as one list twice. -->
{#if nested}
  <nav class="ds-tabs ds-tabs--nested" aria-label={label} data-ds-tabs>
    {#each tabs as tab, i (tab.id)}
      <Tag href="#/{tab.id}" data-ds-tab={tab.id} aria-current={i === current ? 'page' : undefined}>{tab.label}</Tag>
    {/each}
  </nav>
{:else}
  <nav class="ds-tabs" aria-label={label} data-ds-tabs>
    <div class="ds-tabs__row">
      {#each tabs as tab, i (tab.id)}
        <a
          class="ds-tabs__tab"
          href="#/{tab.id}"
          data-ds-tab={tab.id}
          data-ds-place={`${roman(i + 1)} · ${tab.label}`}
          aria-current={i === current ? 'page' : undefined}
        >
          <span class="ds-tabs__numeral">{roman(i + 1)}</span>
          <span>{tab.label}</span>
        </a>
      {/each}
    </div>
    {#if end}
      <div class="ds-tabs__end">{@render end()}</div>
    {/if}
  </nav>
{/if}

<style>
  /* A row of labels, not a row of buttons: the strip is read along like a ruled line of an
     index, so tabs are divided by a hairline and carry no padding above or below the words. */
  .ds-tabs {
    display: flex;
    align-items: center;
    gap: var(--ds-space-4);
    padding: 0 var(--ds-gutter);
    border-bottom: var(--ds-hairline) solid var(--ds-line);
  }

  /* Inside a sheet, on its gutter: chips over the page they switch, no rule of their own. Tag's
     look; the padding makes a label-sized tag a target for a finger. */
  .ds-tabs--nested {
    flex-wrap: wrap;
    gap: var(--ds-space-1);
    padding: var(--ds-space-4) 0 0;
    border-bottom: 0;
  }

  .ds-tabs--nested :global(.ds-tag) {
    padding: var(--ds-space-1) var(--ds-space-2);
  }

  /* A tab is a choice, so a shut one is no raised action; Tag marks the open one. */
  .ds-tabs--nested :global(.ds-tag:not([aria-current='page'])) {
    --tag-word: var(--tag-ink);
    --tag-ground: transparent;
  }

  .ds-tabs__row {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    min-width: 0;
  }

  .ds-tabs__tab {
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: baseline;
    /* The numeral sits closer to its own label than the label to the hairline, or it reads as
       the tail of the tab before. Two steps either side, no more: at three an explainer's seven
       labels took two rows at 1280 though their words fit in one. */
    gap: var(--ds-space-1);
    padding: var(--ds-space-1) var(--ds-space-2);
    color: var(--ds-muted);
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    text-decoration: none;
    text-transform: uppercase;
  }

  .ds-tabs__tab:first-child {
    padding-left: 0;
  }

  .ds-tabs__tab + .ds-tabs__tab {
    border-left: var(--ds-hairline) solid var(--ds-line-soft);
  }

  .ds-tabs__tab:hover,
  .ds-tabs__tab[aria-current='page'] {
    color: var(--ds-text);
  }

  /* The tint sits behind the label and reaches into the padding without moving anything; the
     open tab, already marked, takes none. */
  .ds-tabs__tab::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 0;
    background: var(--ds-surface-hover);
    opacity: 0;
  }

  .ds-tabs__tab:first-child::before {
    left: calc(var(--ds-space-2) * -1);
  }

  .ds-tabs__tab:not([aria-current='page']):hover::before {
    opacity: 1;
  }

  /* Bold by a stroke, as a chosen Tag is: a strong weight is wider and would move the row. */
  .ds-tabs__tab[aria-current='page'] {
    -webkit-text-stroke: 0.04em currentcolor;
  }

  /* A rule under the open tab, drawn inside it so the marker costs no height and cannot stack
     with the hairline of the row below on the phone grid. Under the words, not the cell: the
     first tab has no padding on its left, and a rule the cell's width hung off its right. */
  .ds-tabs__tab[aria-current='page']::after {
    content: '';
    position: absolute;
    inset: auto var(--ds-space-2) 0;
    height: calc(var(--ds-hairline) * 2);
    background: var(--ds-text);
  }

  .ds-tabs__tab:first-child[aria-current='page']::after {
    left: 0;
  }

  /* A rung down in faint ink, so it reads as a marker; the open tab's takes the text ink. */
  .ds-tabs__numeral {
    color: var(--ds-faint);
    font-size: var(--ds-size-micro);
  }

  .ds-tabs__tab[aria-current='page'] .ds-tabs__numeral {
    color: var(--ds-text);
  }

  .ds-tabs__end {
    flex: none;
  }

  /* A wrapped flex row starts each line at its own left edge; a two-column grid has one by
     construction, and the tab becomes a target for a thumb rather than a line of an index.
     Each tab is a subgrid of numeral and label, so a column's labels share a left edge whatever
     the width of III beside I. */
  @media (max-width: 720px) {
    .ds-tabs:not(.ds-tabs--nested) {
      padding: 0;
    }

    .ds-tabs__row {
      display: grid;
      grid-template-columns: auto 1fr auto 1fr;
    }

    .ds-tabs__tab,
    .ds-tabs__tab:first-child {
      display: grid;
      grid-column: span 2;
      grid-template-columns: subgrid;
      column-gap: var(--ds-space-2);
      padding: var(--ds-space-2) var(--ds-gutter);
      border-top: var(--ds-hairline) solid var(--ds-line-soft);
      border-left: 0;
    }

    .ds-tabs__tab + .ds-tabs__tab {
      border-left: 0;
    }

    .ds-tabs__tab:first-child::before {
      left: 0;
    }

    .ds-tabs__tab[aria-current='page']::after,
    .ds-tabs__tab:first-child[aria-current='page']::after {
      inset-inline: 0;
    }

    .ds-tabs__tab:nth-child(even) {
      border-left: var(--ds-hairline) solid var(--ds-line-soft);
    }

    .ds-tabs__end {
      padding-inline-end: var(--ds-gutter);
    }
  }
</style>
