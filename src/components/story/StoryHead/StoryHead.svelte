<script>
  import Label from '../../core/Label/Label.svelte';
  import Spec from '../../core/Spec/Spec.svelte';
  import Wall from '../../core/Wall/Wall.svelte';

  /**
   * The title block over the first page. `standfirst` is rendered inline HTML; `facts` are rows
   * of a spec sheet, their values HTML; `children` follow them, as a shelf's palette does.
   * @type {{
   *   title: string,
   *   standfirst?: string,
   *   date?: string,
   *   facts?: import('../../../types.js').StoryFact[],
   *   children?: import('svelte').Snippet,
   * }}
   */
  let { title, standfirst = '', date = '', facts = [], children } = $props();
</script>

<!-- eslint-disable svelte/no-at-html-tags -- the words arrive as HTML the Markdown pipeline rendered -->
<header class="ds-story-head">
  {#if date}
    <Label as="p">{date}</Label>
  {/if}
  <Wall>{title}</Wall>
  {#if standfirst}
    <p class="ds-story-head__standfirst">{@html standfirst}</p>
  {/if}
  {#if facts.length}
    <Spec>
      {#each facts as [key, value] (key)}
        <dt>{key}</dt>
        <dd>{@html value}</dd>
      {/each}
    </Spec>
  {/if}
  {@render children?.()}
</header>

<style>
  .ds-story-head {
    padding-block: var(--ds-space-6) var(--ds-space-4);
  }

  .ds-story-head > :global(* + *) {
    margin-block-start: var(--ds-space-2);
  }

  /* Held to a few words a line, so the title reads as a poster, not a sentence. */
  .ds-story-head > :global(.ds-wall) {
    max-width: 14ch;
  }

  .ds-story-head__standfirst {
    max-width: var(--ds-measure);
    font-size: var(--ds-size-medium);
    line-height: var(--ds-leading);
  }
</style>
