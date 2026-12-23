<script>
  import Code from '../../core/Code/Code.svelte';
  import Label from '../../core/Label/Label.svelte';
  import Tag from '../../core/Tag/Tag.svelte';

  /**
   * `raw`: the record shown in place of the body by the row's end button (`fold.js`).
   * @type {{
   *   id?: string,
   *   title: string,
   *   note?: string,
   *   open?: boolean,
   *   nested?: boolean,
   *   raw?: string,
   *   rawLabel?: string,
   *   children: import('svelte').Snippet,
   * }}
   */
  let { id, title, note, open = false, nested = false, raw, rawLabel = 'raw', children } = $props();
</script>

<details class={['ds-fold', nested && 'ds-fold--nested']} {id} {open}>
  <summary class="ds-fold__summary"
    >{#if raw !== undefined}<Tag button aria-pressed="false" data-ds-fold-raw>{rawLabel}</Tag>{/if}{#if nested}{title}{:else}<Label
        >{title}</Label
      >{/if}{#if note}<span class="ds-fold__note">{note}</span>{/if}</summary
  >
  <div class="ds-fold__body">{@render children()}</div>
  {#if raw !== undefined}
    <div class="ds-fold__raw" hidden><Code block text={raw} language="json" wrap /></div>
  {/if}
</details>

<style>
  /* What a console holds but a glance does not need, shut under its name. */
  .ds-fold {
    border-top: var(--ds-hairline) solid var(--ds-line);
  }

  /* A call's arguments are one long word: break it, or the marker stands alone on its line. */
  .ds-fold__summary {
    padding-block: var(--ds-space-1);
    overflow-wrap: anywhere;
  }

  .ds-fold__summary::marker {
    color: var(--ds-faint);
    font-size: var(--ds-label-size);
  }

  /* The raw button ends the row; the marker and the head keep the line's start. */
  .ds-fold__summary > :global(.ds-tag) {
    float: inline-end;
    margin-inline-start: var(--ds-space-2);
  }

  .ds-fold__note {
    margin-inline-start: var(--ds-space-2);
    color: var(--ds-muted);
    font-size: var(--ds-size-small);
  }

  .ds-fold__body,
  .ds-fold__raw {
    display: grid;
    gap: var(--ds-space-2);
    padding-block: var(--ds-space-1) var(--ds-space-3);
  }

  .ds-fold__body > :global(*),
  .ds-fold__raw > :global(*) {
    min-width: 0;
  }

  /* Swapped by fold.js: the record in place of what was drawn from it. */
  .ds-fold__body:global([hidden]),
  .ds-fold__raw[hidden] {
    display: none;
  }

  /* A record's parts: small rows, no hairline between them, the body indented. */
  .ds-fold--nested {
    border-top: none;
  }

  .ds-fold--nested > .ds-fold__summary {
    padding-block: 0;
    font-size: var(--ds-size-small);
  }

  .ds-fold--nested > .ds-fold__body,
  .ds-fold--nested > .ds-fold__raw {
    gap: var(--ds-space-1);
    padding-block: 0 var(--ds-space-1);
    padding-inline-start: var(--ds-space-3);
  }
</style>
