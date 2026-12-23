<script>
  import { sig } from '../../../story/layout.js';
  import { Fit } from '../../../story/model.js';
  import Media from '../Media/Media.svelte';

  /**
   * A row of pictures read left to right. At `aspect` every picture wears one ratio, the page's
   * unless its own, so the row reads as panels; on a phone it folds to two across. At `height`
   * the row shares one height, capped, and each picture keeps its shape: it never wraps, and a
   * wide one simply takes more of the row.
   * @type {{
   *   media: import('../../../types.js').StoryPicture[],
   *   fit?: import('../../../types.js').StoryFit,
   *   aspect?: import('../../../types.js').StoryAspect | null,
   * }}
   */
  let { media, fit = Fit.ASPECT, aspect = null } = $props();

  /** @param {import('../../../types.js').StoryAspect | null | undefined} shape */
  function ratio(shape) {
    // Each picture's shape, as data: the flex grow and the cap both scale with it.
    return shape ? `--ds-row-ratio: ${sig(shape[0] / shape[1], 4)}` : undefined;
  }
</script>

<div class={['ds-picture-row', `ds-picture-row--${fit}`]}>
  {#each media as picture (picture.key)}
    {@const shape = picture.aspect ?? aspect}
    {#if fit === Fit.HEIGHT}
      <div class="ds-picture-row__cell" style={ratio(shape)}><Media {...picture} aspect={shape} /></div>
    {:else}
      <Media {...picture} aspect={shape} />
    {/if}
  {/each}
</div>

<style>
  .ds-picture-row {
    gap: var(--ds-space-2);
  }

  .ds-picture-row--aspect {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(0, 1fr);
  }

  /* Each cell grows by its ratio and stops at that ratio times the cap, so the row shares one
     height: the cap, or less when the row would not fit the width otherwise. */
  .ds-picture-row--height {
    --row-cap: calc(4 * var(--ds-space-8));
    display: flex;
  }

  .ds-picture-row__cell {
    flex: var(--ds-row-ratio) 1 0;
    min-width: 0;
    max-width: calc(var(--ds-row-ratio) * var(--row-cap));
  }

  /* A strip stays a row down to two across before it folds: a comic reads across, and a column
     of panels is a different comic. A row at one height only lowers its cap. */
  @media (max-width: 34rem) {
    .ds-picture-row--aspect {
      grid-auto-flow: row;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .ds-picture-row--height {
      --row-cap: calc(2.5 * var(--ds-space-8));
    }
  }
</style>
