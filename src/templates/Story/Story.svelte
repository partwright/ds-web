<script module>
  import {
    ComicRow,
    Cover,
    Log,
    Pair,
    Single,
    Split,
    Strip,
    TextPage,
    TreePage,
  } from '../../components/index.js';
  import { Layout } from '../../story/model.js';

  // One component per layout; the model's closed set decides which exist. Each takes the props
  // build.js made for its layout, which the map's one type cannot say.
  const COMPONENTS = /** @type {Readonly<Record<import('../../types.js').StoryLayout, import('svelte').Component<Record<string, unknown>>>>} */ (
    /** @type {unknown} */ (
      Object.freeze({
    [Layout.COVER]: Cover,
    [Layout.TEXT]: TextPage,
    [Layout.SINGLE]: Single,
    [Layout.SPLIT]: Split,
    [Layout.STRIP]: Strip,
    [Layout.PAIR]: Pair,
    [Layout.TREE]: TreePage,
    [Layout.COMIC]: ComicRow,
    [Layout.LOG]: Log,
      })
    )
  );
</script>

<script>
  import { Gallery, Masthead, Mood, SchemeSwitch, Sheet, StoryHead } from '../../components/index.js';
  import Chrome from '../Chrome/Chrome.svelte';

  /**
   * @type {{
   *   stories: Array<{ head: import('./build.js').StoryHeadProps | null, pages: import('./build.js').StoryPart[], scheme?: 'light' | 'dark' }>,
   *   frame: 'fragment' | 'page' | 'chrome',
   *   viewer: { parts?: import('../../types.js').GalleryPart[], words?: Partial<import('../../types.js').GalleryWords> } | null,
   *   schemes: string[],
   *   title: string,
   *   chrome?: Omit<import('../../types.js').ChromeDocument, 'fragment'>,
   * }}
   */
  let { stories, frame, viewer, schemes, title, chrome } = $props();
  const moods = $derived(stories.length > 1);
</script>

{#snippet article(/** @type {{ head: import('./build.js').StoryHeadProps | null, pages: import('./build.js').StoryPart[] }} */ told)}
  <article>
    {#if told.head}<StoryHead {...told.head} />{/if}
    {#each told.pages as part, i (i)}
      {@const Component = COMPONENTS[part.layout]}
      <Component {...part.props} />
    {/each}
    <!-- One story's viewer sits in its article, so a fragment stays one element. -->
    {#if viewer && !moods}<Gallery {...viewer} />{/if}
  </article>
{/snippet}

{#snippet told()}
  {#if moods}
    {#if frame === 'fragment'}<SchemeSwitch {schemes} />{/if}
    {#each stories as story (story.scheme)}
      <Mood scheme={story.scheme ?? 'light'}>{@render article(story)}</Mood>
    {/each}
  {:else}
    {@render article(stories[0])}
  {/if}
  {#if viewer && moods}<Gallery {...viewer} />{/if}
{/snippet}

{#snippet switcher()}<SchemeSwitch {schemes} />{/snippet}

{#if frame === 'chrome' && chrome}
  <Chrome {...chrome}>{@render told()}</Chrome>
{:else if frame === 'page'}
  <!-- Two moods carry two titles; the masthead names neither rather than the wrong one. -->
  <Masthead start={moods ? undefined : title} end={schemes.length ? switcher : undefined} />
  <Sheet as="main">{@render told()}</Sheet>
{:else}
  {@render told()}
{/if}
