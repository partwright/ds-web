<script module>
  import { Layout } from '../../../story/model.js';

  // Only these layouts move anything; the rest are the plain grid and wear no modifier, since a
  // class nothing defines is one the reference gate refuses.
  const STYLED = Object.freeze([Layout.COVER, Layout.SPLIT, Layout.COMIC]);
</script>

<script>
  import Label from '../../core/Label/Label.svelte';
  import Prose from '../../core/Prose/Prose.svelte';
  import Spec from '../../core/Spec/Spec.svelte';
  import Title from '../../core/Title/Title.svelte';

  /**
   * The section every layout is: a hairline cut, the number in the label column, the heading,
   * the media, the prose, then whatever the layout adds and the page's facts. A `rail` takes the
   * number's place and holds still while the rest scrolls past; `pending` mutes the heading of
   * something still to come.
   * @type {{
   *   layout: import('../../../types.js').StoryLayout,
   *   side?: import('../../../types.js').StorySide,
   *   id: string,
   *   number?: string,
   *   heading?: string,
   *   text?: string,
   *   facts?: import('../../../types.js').StoryFact[],
   *   media?: import('svelte').Snippet,
   *   children?: import('svelte').Snippet,
   *   rail?: import('svelte').Snippet,
   *   pending?: boolean,
   * }}
   */
  let {
    layout,
    side = 'left',
    id,
    number = '',
    heading = '',
    text = '',
    facts = [],
    media,
    children,
    rail,
    pending = false,
  } = $props();
</script>

<!-- eslint-disable svelte/no-at-html-tags -- the words arrive as HTML the Markdown pipeline rendered -->
{#snippet cells()}
  {#if heading}
    <div class="ds-story-page__heading"><Title>{@html heading}</Title></div>
  {/if}
  {#if media}
    <div class="ds-story-page__media">{@render media()}</div>
  {/if}
  {#if text}
    <div class="ds-story-page__text"><Prose>{@html text}</Prose></div>
  {/if}
  {#if children}
    <div class="ds-story-page__body">{@render children()}</div>
  {/if}
  {#if facts.length}
    <div class="ds-story-page__facts">
      <Spec>
        {#each facts as [key, value] (key)}
          <dt>{key}</dt>
          <dd>{@html value}</dd>
        {/each}
      </Spec>
    </div>
  {/if}
{/snippet}

<section
  class={[
    'ds-story-page',
    STYLED.some((l) => l === layout) && `ds-story-page--${layout}`,
    layout === Layout.SPLIT && `ds-story-page--${side}`,
    pending && 'ds-story-page--pending',
  ]}
  {id}
>
  {#if rail}
    <!-- The rail's cell spans the entry, so it can stay in view while the entry scrolls. -->
    <div class="ds-story-page__rail">{@render rail()}</div>
    <div class="ds-story-page__entry">{@render cells()}</div>
  {:else}
    <!-- A comic row is one beat of a sequence, not a numbered plate. -->
    {#if number && layout !== Layout.COMIC}
      <div class="ds-story-page__number"><Label as="p">{number}</Label></div>
    {/if}
    {@render cells()}
  {/if}
</section>

<style>
  /* A page is a section cut from the sheet by one solid hairline, its number in the label
     column. The layouts differ only in where the media goes against the prose, and every one
     collapses to a single column below the width where two stop being readable, media first,
     because the picture is what the words are about. */
  .ds-story-page {
    display: grid;
    grid-template-columns: minmax(6rem, 10rem) 1fr;
    column-gap: var(--ds-space-4);
    row-gap: var(--ds-space-3);
    padding-block: var(--ds-space-4) var(--ds-space-6);
    border-top: var(--ds-hairline) solid var(--ds-line);
  }

  /* A cell's automatic minimum is the min-content of what is in it, and one wide picture would
     otherwise set the width of the page. */
  .ds-story-page > * {
    min-width: 0;
  }

  .ds-story-page__number {
    grid-column: 1;
    grid-row: 1;
  }

  .ds-story-page__heading,
  .ds-story-page__media,
  .ds-story-page__text,
  .ds-story-page__body,
  .ds-story-page__facts {
    grid-column: 2;
  }

  /* --- cover: the picture crosses the sheet, the label column included */

  .ds-story-page--cover {
    border-top: 0;
    padding-block-start: 0;
  }

  .ds-story-page--cover .ds-story-page__media {
    grid-column: 1 / -1;
  }

  .ds-story-page--cover .ds-story-page__heading {
    grid-column: 1 / -1;
  }

  .ds-story-page--cover .ds-story-page__heading > :global(.ds-title) {
    font-size: var(--ds-size-huge);
    line-height: var(--ds-display-leading);
  }

  /* --- split: picture beside prose */

  .ds-story-page--split .ds-story-page__media,
  .ds-story-page--split .ds-story-page__text {
    grid-row: 2;
  }

  .ds-story-page--split .ds-story-page__heading ~ .ds-story-page__media,
  .ds-story-page--split .ds-story-page__heading ~ .ds-story-page__text {
    grid-row: 3;
  }

  .ds-story-page--split {
    grid-template-columns: minmax(6rem, 10rem) minmax(0, 1fr) minmax(0, 1fr);
  }

  .ds-story-page--split .ds-story-page__heading,
  .ds-story-page--split .ds-story-page__facts {
    grid-column: 2 / -1;
  }

  .ds-story-page--left .ds-story-page__media {
    grid-column: 2;
  }

  .ds-story-page--left .ds-story-page__text {
    grid-column: 3;
  }

  .ds-story-page--right .ds-story-page__media {
    grid-column: 3;
  }

  .ds-story-page--right .ds-story-page__text {
    grid-column: 2;
  }

  /* --- log: the rail beside the entry, held in view while the entry scrolls */

  .ds-story-page__rail {
    position: sticky;
    top: var(--ds-space-3);
    grid-column: 1;
    align-self: start;
  }

  /* A column of its own rather than the page's rows: the rail's cell then spans all of it. */
  .ds-story-page__entry {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-3);
    grid-column: 2;
  }

  /* Still to come: the heading is a tagline in the secondary ink. */
  .ds-story-page--pending .ds-story-page__heading {
    color: var(--ds-muted);
  }

  .ds-story-page--pending .ds-story-page__heading > :global(.ds-title) {
    font-weight: var(--ds-weight-text);
  }

  /* --- comic: no label column; a row is one beat of a sequence and takes the sheet */

  .ds-story-page--comic {
    grid-template-columns: minmax(0, 1fr);
  }

  .ds-story-page--comic > * {
    grid-column: 1;
  }

  /* Rows in a run read as one comic: a gutter between them, not a cut. */
  .ds-story-page--comic:has(+ :global(.ds-story-page--comic)) {
    padding-block-end: 0;
  }

  :global(.ds-story-page--comic) + .ds-story-page--comic {
    padding-block-start: var(--ds-space-2);
    border-top: 0;
  }

  /* Below this the label column and a picture column cannot both keep a width anything can be
     set in. The number moves above the page, the split stacks with the picture first, and a log's
     rail stops holding still and heads its entry. */
  @media (max-width: 34rem) {
    .ds-story-page,
    .ds-story-page--split {
      grid-template-columns: minmax(0, 1fr);
    }

    /* At the specificity of the widest rule above: a placement from a two-class selector
       outranks a one-class reset, and the split would keep its phantom columns. */
    .ds-story-page > *,
    .ds-story-page--split > *,
    .ds-story-page--split .ds-story-page__heading ~ .ds-story-page__media,
    .ds-story-page--split .ds-story-page__heading ~ .ds-story-page__text,
    .ds-story-page--split .ds-story-page__heading,
    .ds-story-page--split .ds-story-page__facts,
    .ds-story-page--left .ds-story-page__media,
    .ds-story-page--left .ds-story-page__text,
    .ds-story-page--right .ds-story-page__media,
    .ds-story-page--right .ds-story-page__text {
      grid-column: 1;
      grid-row: auto;
    }

    .ds-story-page__rail {
      position: static;
    }
  }
</style>
