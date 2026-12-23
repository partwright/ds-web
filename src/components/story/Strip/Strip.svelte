<script>
  import { Fit, Layout } from '../../../story/model.js';
  import PictureRow from '../PictureRow/PictureRow.svelte';
  import StoryPage from '../StoryPage/StoryPage.svelte';

  /**
   * Two to four panels in a row, read left to right, the prose under the row. `aspect` is the
   * page's, worn by every panel without its own, so the row reads as one row and not four
   * rectangles of different heights; `fit` height keeps each picture's shape at one height.
   * @type {import('../../../types.js').StorySection & {
   *   media: import('../../../types.js').StoryPicture[],
   *   aspect?: import('../../../types.js').StoryAspect | null,
   *   fit?: import('../../../types.js').StoryFit,
   * }}
   */
  let { media: panels, aspect = null, fit = Fit.ASPECT, ...page } = $props();
</script>

<StoryPage layout={Layout.STRIP} {...page}>
  {#snippet media()}
    <PictureRow media={panels} {aspect} {fit} />
  {/snippet}
</StoryPage>
