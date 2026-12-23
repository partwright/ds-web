<script>
  import { Dialog, Masthead, Page, Plate, SchemeSwitch, Search, Sheet, Tabs, Tag } from '../../components/index.js';
  import { grouped } from './groups.js';
  import ReadingSection from './ReadingSection.svelte';

  /**
   * The standalone explainer. `data` is the JSON element, as markup: this file cannot spell a
   * closing script tag.
   * @type {{
   *   title: string,
   *   pages: import('../../types.js').ReadingPage[],
   *   words: import('../../markdown/define.js').AllWords,
   *   measure: 'wide' | 'theme',
   *   glossary?: { id: string, label: string },
   *   search: import('../../types.js').SearchWords,
   *   data: string,
   * }}
   */
  let { title, pages, words, measure, glossary, search, data } = $props();

  const schemes = ['auto', 'light', 'dark'];
  const labels = $derived({ auto: words.schemeAuto, light: words.schemeLight, dark: words.schemeDark });
  const groups = $derived(grouped(pages));
</script>

<Page>
  <Masthead start={title}>
    {#snippet end()}
      <Search {...search} glossary={glossary?.id} />
      {#if glossary}<Tag button data-ds-open={glossary.id}>{glossary.label}</Tag>{/if}
      <SchemeSwitch {schemes} {labels} label={words.scheme} />
    {/snippet}
  </Masthead>
  <Tabs tabs={groups.map(({ page }) => ({ id: page.id, label: page.label }))} label={words.contents} />
  <Sheet as="main">
    {#each groups as { page, kids }, i (page.id)}
      {#if kids.length}
        <!-- The first level's panel: tabs.js opens the group a tab's own page sits in. -->
        <div data-ds-tab-group hidden={i > 0}>
          <Tabs
            nested
            tabs={[{ id: page.id, label: words.overview }, ...kids.map((k) => ({ id: k.id, label: k.label }))]}
            label={page.label}
          />
          <ReadingSection {page} top="h1" {measure} />
          {#each kids as kid (kid.id)}<ReadingSection page={kid} top="h1" {measure} hidden />{/each}
        </div>
      {:else}
        <ReadingSection {page} top="h1" {measure} hidden={i > 0} />
      {/if}
    {/each}
  </Sheet>
  <Plate start={title} />
</Page>
<Dialog close={words.close} />
<!-- eslint-disable-next-line svelte/no-at-html-tags -- the build's escaped JSON -->
{@html data}
