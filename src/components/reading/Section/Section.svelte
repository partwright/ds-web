<script module>
  /** How wide a prose line runs: past 100ch a line is no longer read in one sweep. */
  export const MEASURES = Object.freeze(['wide', 'theme']);
</script>

<script>
  import Title from '../../core/Title/Title.svelte';

  /**
   * @type {{
   *   id?: string,
   *   title?: string,
   *   overview?: boolean,
   *   lede?: string,
   *   top?: 'h1' | 'h2',
   *   measure?: 'wide' | 'theme',
   *   hidden?: boolean,
   *   bare?: boolean,
   *   children?: import('svelte').Snippet,
   * }}
   */
  let { id, title, overview = false, lede, top = 'h2', measure = 'wide', hidden = false, bare = false, children } = $props();
</script>

<!-- A page of an explainer. The body is the Markdown pipeline's flow, so the rules below reach
     elements no component of this one drew. `lede` is already-rendered inline HTML. -->
<!-- `hidden` holds a tab's panel back before tabs.js runs, so the first paint is one page. -->
<!-- `bare` is the flow alone, for a page the dialog shows under its own bar. -->
<svelte:element
  this={bare ? 'div' : 'section'}
  {id}
  {hidden}
  class={[
    'ds-section',
    overview && 'ds-section--overview',
    measure === 'theme' && 'ds-section--theme',
    bare && 'ds-section--bare',
  ]}
>
  {#if title}<Title as={overview ? top : 'h2'}>{title}</Title>{/if}
  {#if lede}
    <!-- eslint-disable-next-line svelte/no-at-html-tags -- rendered by the Markdown pipeline at build time, never from input -->
    <p class="ds-section__lede">{@html lede}</p>
  {/if}
  {@render children?.()}
</svelte:element>

<style>
  /* Code in prose is as big as the prose: `from-font` computes to the prose face's x-height ratio
     here, and code inherits it as a number, so any mono renders at that x-height. */
  .ds-section {
    --section-measure: 100ch;
    padding-block: var(--ds-space-8);
    border-top: var(--ds-hairline) solid var(--ds-line);
    font-size-adjust: ex-height from-font;
  }

  .ds-section--theme {
    --section-measure: var(--ds-measure);
  }

  .ds-section:first-child {
    border-top: 0;
  }

  .ds-section--bare {
    padding-block: 0;
    border-top: 0;
  }

  /* A heading that opens a dialog's text keeps no rule: the bar's line is right above it. */
  .ds-section--bare > :global(:first-child) {
    margin-block-start: 0;
    padding-block-start: 0;
    border-top: 0;
  }

  /* Under a tab strip one section shows at a time, so none opens with a rule. */
  .ds-section:has(~ :global(.ds-section[hidden])),
  :global(.ds-section[hidden]) ~ .ds-section {
    border-top: 0;
  }

  .ds-section > :global(*) + :global(*) {
    margin-block-start: var(--ds-space-3);
  }

  .ds-section :global(:is(p, ul, ol)) {
    max-width: var(--section-measure);
  }

  /* A table in the flow is read like the prose round it; one in a column is already narrower. */
  .ds-section > :global(.ds-table) {
    max-width: var(--section-measure);
  }

  /* Room for the marker and no more; items sit at the prose's leading, the marker parts them. */
  .ds-section :global(ol) {
    padding-inline-start: var(--ds-space-4);
  }

  /* A bullet two spaces in, as typed. The marker is a cell, so wrapped lines hang at its exact
     width in any face; the item's content falls into one anonymous cell beside it. */
  .ds-section :global(ul) {
    display: table;
    width: 100%;
    padding: 0;
    list-style: none;
  }

  .ds-section :global(ul > li) {
    display: table-row;
  }

  .ds-section :global(ul > li)::before {
    content: "\a0\a0•\a0";
    display: table-cell;
    white-space: pre;
  }

  /* A list continues the sentence that introduces it, as the next line would. */
  .ds-section :global(p + ul) {
    margin-block-start: 0;
  }

  /* A lead names the block under it, in label type. */
  .ds-section :global(h4) {
    margin: 0;
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    line-height: 1.3;
    text-transform: uppercase;
  }

  /* A quote is secondary to the prose beside it: the sections' hairline, smaller and muted. */
  .ds-section :global(blockquote) {
    margin: 0;
    padding-inline-start: var(--ds-space-3);
    border-inline-start: var(--ds-hairline) solid var(--ds-line);
    font-size: var(--ds-size-small);
    color: var(--ds-muted);
  }

  .ds-section :global(blockquote > * + *) {
    margin-block-start: var(--ds-space-2);
  }

  /* Its list is a stack of lines: the rule already sets it off, a bullet would mark it twice. */
  .ds-section :global(blockquote ul > li) {
    display: block;
  }

  .ds-section :global(blockquote ul > li + li) {
    margin-block-start: var(--ds-space-1);
  }

  .ds-section :global(blockquote ul > li)::before {
    content: none;
  }

  .ds-section :global(strong) {
    font-weight: var(--ds-weight-strong);
  }

  .ds-section :global(code) {
    font-family: var(--ds-font-mono);
    font-size: inherit;
  }

  /* The overview's title opens the whole explainer, so it stands at display size. */
  .ds-section--overview > :global(.ds-title) {
    font-size: var(--ds-size-display);
  }

  .ds-section__lede {
    font-size: var(--ds-size-medium);
    color: var(--ds-muted);
  }

  .ds-section :global(h3) {
    margin-block-start: var(--ds-space-8);
    padding-block-start: var(--ds-space-2);
    border-top: var(--ds-hairline) solid var(--ds-line-soft);
    font-family: var(--ds-font-display);
    font-size: var(--ds-size-medium);
    font-weight: var(--ds-weight-strong);
    line-height: 1.25;
  }

  /* The overview's sections are steps, so only they are numbered. */
  .ds-section--overview {
    counter-reset: step;
  }

  .ds-section--overview :global(h3)::before {
    counter-increment: step;
    content: counter(step, decimal-leading-zero) " — ";
    color: var(--ds-faint);
    font-weight: var(--ds-weight-text);
  }
</style>
