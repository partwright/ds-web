<script>
  import { Layout } from '../../../story/model.js';
  import Media from '../Media/Media.svelte';
  import StoryPage from '../StoryPage/StoryPage.svelte';

  /**
   * One picture across the sheet, the label column included, the heading at display size. The
   * opening page.
   * @type {import('../../../types.js').StorySection & { media: import('../../../types.js').StoryPicture }}
   */
  let { media: picture, ...page } = $props();
</script>

<StoryPage layout={Layout.COVER} {...page}>
  {#snippet media()}
    <Media {...picture} cover />
  {/snippet}
</StoryPage>
