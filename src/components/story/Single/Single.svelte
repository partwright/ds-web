<script>
  import { Layout } from '../../../story/model.js';
  import Media from '../Media/Media.svelte';
  import StoryPage from '../StoryPage/StoryPage.svelte';

  /**
   * One picture across the column, the prose under it.
   * @type {import('../../../types.js').StorySection & { media: import('../../../types.js').StoryPicture }}
   */
  let { media: picture, ...page } = $props();
</script>

<StoryPage layout={Layout.SINGLE} {...page}>
  {#snippet media()}
    <Media {...picture} />
  {/snippet}
</StoryPage>
