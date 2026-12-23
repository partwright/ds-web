<script>
  import { Layout } from '../../../story/model.js';
  import Label from '../../core/Label/Label.svelte';
  import Prose from '../../core/Prose/Prose.svelte';
  import StoryPage from '../StoryPage/StoryPage.svelte';

  /**
   * Two columns of prose under one heading, each column rendered block HTML; on a phone they
   * stack, first column first. `more` is a read-on line per column, inline HTML, empty for none.
   * @type {Omit<import('../../../types.js').StorySection, 'text'> & {
   *   columns: [string, string],
   *   more?: string[],
   * }}
   */
  let { columns, more = [], ...page } = $props();
</script>

<!-- eslint-disable svelte/no-at-html-tags -- the words arrive as HTML the Markdown pipeline rendered -->
<StoryPage layout={Layout.PAIR} {...page}>
  <div class="ds-pair">
    {#each columns as column, i (i)}
      <div class="ds-pair__column">
        <Prose>{@html column}</Prose>
        {#if more[i]}
          <Label as="p">{@html more[i]}</Label>
        {/if}
      </div>
    {/each}
  </div>
</StoryPage>

<style>
  .ds-pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: var(--ds-space-4);
  }

  /* Both columns stretch to the taller and a column's more-line sits at its foot, so links
     beside a shorter column land level with their neighbour's. */
  .ds-pair__column {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-3);
  }

  .ds-pair__column > :global(.ds-label) {
    margin-block-start: auto;
  }

  @media (max-width: 34rem) {
    .ds-pair {
      grid-template-columns: minmax(0, 1fr);
      row-gap: var(--ds-space-3);
    }
  }
</style>
