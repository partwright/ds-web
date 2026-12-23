<script>
  import { Layout, Side } from '../../../story/model.js';
  import Media from '../Media/Media.svelte';
  import StoryPage from '../StoryPage/StoryPage.svelte';

  /**
   * The picture beside the prose, on `side`; on a phone it stacks, picture first.
   * @type {import('../../../types.js').StorySection & {
   *   media: import('../../../types.js').StoryPicture,
   *   side?: import('../../../types.js').StorySide,
   * }}
   */
  let { media: picture, side = Side.LEFT, ...page } = $props();
</script>

<StoryPage layout={Layout.SPLIT} {side} {...page}>
  {#snippet media()}
    <Media {...picture} />
  {/snippet}
</StoryPage>
