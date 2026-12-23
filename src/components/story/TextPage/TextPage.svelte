<script>
  import { Layout } from '../../../story/model.js';
  import StoryPage from '../StoryPage/StoryPage.svelte';

  /**
   * Prose alone, at reading measure.
   * @type {import('../../../types.js').StorySection}
   */
  let page = $props();
</script>

<StoryPage layout={Layout.TEXT} {...page} />
