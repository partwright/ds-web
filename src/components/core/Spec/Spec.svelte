<script>
  /**
   * `rows` for plain text; children for rows whose value is markup, written as `dt` and `dd`.
   * @type {{ rows?: import('../../../types.js').SpecRow[], children?: import('svelte').Snippet }}
   */
  let { rows = [], children } = $props();
</script>

<dl class="ds-spec">
  {#each rows as [field, value], i (i)}
    <dt>{field}</dt>
    <dd>{value}</dd>
  {/each}
  {@render children?.()}
</dl>

<style>
  /* The technical-documentation register: a field, a hairline, a value. Index's shape on
     purpose - one holds prose on the right, the other a measurement. Global so a bare dl in
     Prose, written in Markdown or by hand, is the same sheet without a class. */
  :global {
    .ds-spec,
    .ds-prose dl {
      display: grid;
      grid-template-columns: minmax(8rem, 14rem) minmax(0, 1fr);
      gap: 0 var(--ds-space-4);
    }

    /* A digest or an address has no space to break at, so it breaks anywhere rather than
       widening the column past the screen. */
    :is(.ds-spec, .ds-prose dl) > :is(dt, dd) {
      min-width: 0;
      overflow-wrap: anywhere;
      padding-block: var(--ds-space-1);
      border-top: var(--ds-hairline) solid var(--ds-line-soft);
    }

    :is(.ds-spec, .ds-prose dl) > dt {
      font-size: var(--ds-label-size);
      font-weight: var(--ds-weight-label);
      letter-spacing: var(--ds-label-track);
      text-transform: uppercase;
      color: var(--ds-muted);
    }

    /* Holding 14rem of a 24rem screen for one uppercase word leaves values wrapping after two
       glyphs, so the rows stack. Stacked, field and value read as one row downwards, so the rule
       opening it belongs to the field alone. */
    @media (max-width: 34rem) {
      .ds-spec,
      .ds-prose dl {
        grid-template-columns: minmax(0, 1fr);
      }

      :is(.ds-spec, .ds-prose dl) > dd {
        padding-block-start: 0;
        border-top: 0;
      }
    }
  }
</style>
