<script module>
  /** The dialog entry the search opens in. */
  export const SEARCH_ENTRY = 'ds-search';
</script>

<script>
  import Tag from '../../core/Tag/Tag.svelte';
  import Entry from '../Dialog/Entry.svelte';

  /**
   * The header's search: a magnifier opening the shared dialog on a field, and the results
   * `src/client/search.js` draws under it. `glossary` names the entry searched first; `top` is
   * how many hits a group shows before its more-button. `more` carries `{n}`.
   * @type {{
   *   label: string,
   *   placeholder: string,
   *   none: string,
   *   more: string,
   *   top: number,
   *   glossary?: string,
   * }}
   */
  let { label, placeholder, none, more, top, glossary } = $props();
</script>

<Tag button data-ds-open={SEARCH_ENTRY} aria-label={label} title={label}
  ><svg class="ds-search__icon" viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true" stroke-width="2" stroke-linecap="round"
    ><circle class="ds-search__lens" cx="6.5" cy="6.5" r="4.5" /><path
      class="ds-search__lens"
      d="M10 10l4.5 4.5"
    /></svg
  ></Tag
>
<Entry key={SEARCH_ENTRY} title={label}>
  <div class="ds-search" data-ds-search data-ds-glossary={glossary} data-ds-none={none} data-ds-more={more} data-ds-top={top}>
    <input class="ds-search__input" type="search" {placeholder} aria-label={label} autocomplete="off" spellcheck="false" />
    <div class="ds-search__results" aria-live="polite"></div>
  </div>
</Entry>

<style>
  .ds-search__icon {
    vertical-align: middle;
  }

  /* The lens is drawn in the Tag's ink, so it inverts with the Tag. */
  .ds-search__lens {
    fill: none;
    stroke: currentColor;
  }

  /* The results are drawn by search.js into a clone of the entry, so every part is reached by
     name. The dialog holds its height while they come and go, or it jumps under the typing. */
  :global {
    .ds-dialog:has(.ds-search) {
      height: 85vh;
    }

    /* Hits are lines of the page's prose, so they keep its face, not the dialog's mono. */
    .ds-search {
      font-family: var(--ds-font-sans);
      line-height: var(--ds-leading);
    }

    .ds-search__input {
      box-sizing: border-box;
      width: 100%;
      padding: var(--ds-space-1) var(--ds-space-2);
      border: var(--ds-hairline) solid var(--ds-line);
      border-radius: var(--ds-radius);
      background: var(--ds-bg);
      color: var(--ds-text);
      font: inherit;
    }

    .ds-search__results {
      padding-block-end: var(--ds-space-4);
    }

    .ds-search__group {
      margin-block-start: var(--ds-space-4);
    }

    .ds-search__head {
      display: flex;
      gap: var(--ds-space-2);
      align-items: baseline;
      margin: 0 0 var(--ds-space-1);
      color: var(--ds-muted);
      font-size: var(--ds-label-size);
      font-weight: var(--ds-weight-label);
      letter-spacing: var(--ds-label-track);
      text-transform: uppercase;
    }

    .ds-search__count {
      font-weight: var(--ds-weight-text);
    }

    .ds-search__hits {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .ds-search__item {
      margin: 0;
    }

    /* One line a hit: the match sits near its start, so cutting the end loses only context. */
    .ds-search__hit {
      display: block;
      width: 100%;
      overflow: hidden;
      padding: var(--ds-space-1) 0;
      border: 0;
      background: none;
      color: var(--ds-text);
      font: inherit;
      text-align: start;
      text-decoration: none;
      text-overflow: ellipsis;
      white-space: nowrap;
      cursor: pointer;
    }

    .ds-search__hit:is(:hover, :focus-visible) {
      color: var(--ds-accent);
    }

    .ds-search__mark {
      background: var(--ds-accent);
      color: var(--ds-accent-ink);
    }

    .ds-search__more {
      margin-block-start: var(--ds-space-1);
    }

    .ds-search__none {
      margin-block-start: var(--ds-space-4);
      color: var(--ds-muted);
    }

    /* Where a hit landed, outlined until the reader has found it. */
    .ds-search__found {
      outline: var(--ds-hairline) solid var(--ds-accent);
      outline-offset: var(--ds-space-1);
    }
  }
</style>
