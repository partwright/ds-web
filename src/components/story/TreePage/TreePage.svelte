<script>
  import { Layout } from '../../../story/model.js';
  import Tree from '../../reading/Tree/Tree.svelte';
  import StoryPage from '../StoryPage/StoryPage.svelte';

  /**
   * The files a pipeline reads and writes beside a preview of the selected one, the prose above:
   * reading's Tree, named by the page's anchor, so `src/client/tree.js` runs it.
   * @type {import('../../../types.js').StorySection & {
   *   rows: import('../../../types.js').TreeRow[],
   * }}
   */
  let { rows, ...page } = $props();
</script>

<StoryPage layout={Layout.TREE} {...page}>
  <Tree name={page.id} {rows} />
</StoryPage>
