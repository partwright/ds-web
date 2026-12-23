<script>
  import { Dialog, Search, Tabs, Tag } from '../../components/index.js';
  import Chrome from '../Chrome/Chrome.svelte';
  import { grouped } from '../Reading/groups.js';

  /**
   * A `parts.json` in the site's Chrome: the sections as the Reading template rendered them,
   * under a tab strip, a page with others under it behind a second one. Words come from the
   * explainer's `shell`, the only words parts carry; `data` is the element holding the JSON.
   * @type {{
   *   chrome: Omit<import('../../types.js').ChromeDocument, 'fragment'>,
   *   pages: Array<{ id: string, label: string, html: string, under?: string }>,
   *   glossary?: { id: string, label: string },
   *   search?: import('../../types.js').SearchWords,
   *   contents: string,
   *   overview: string,
   *   close: string,
   *   data: string,
   * }}
   */
  let { chrome, pages, glossary, search, contents, overview, close, data } = $props();
  const groups = $derived(grouped(pages));
</script>

<!-- eslint-disable svelte/no-at-html-tags -- sections the Reading template rendered, and the build's escaped JSON -->
{#snippet opener()}{#if search}<Search {...search} glossary={glossary?.id} />{/if}{#if glossary}<Tag button data-ds-open={glossary.id}>{glossary.label}</Tag>{/if}{/snippet}
<Chrome {...chrome}>
  {#snippet bar()}
    <Tabs
      tabs={groups.map(({ page }) => ({ id: page.id, label: page.label }))}
      label={contents}
      end={glossary || search ? opener : undefined}
    />
  {/snippet}
  {#each groups as { page, kids }, i (page.id)}
    {#if kids.length}
      <div data-ds-tab-group hidden={i > 0}>
        <Tabs
          nested
          tabs={[{ id: page.id, label: overview }, ...kids.map((k) => ({ id: k.id, label: k.label }))]}
          label={page.label}
        />
        {@html page.html}
        {#each kids as kid (kid.id)}{@html kid.html}{/each}
      </div>
    {:else}
      {@html page.html}
    {/if}
  {/each}
</Chrome>
<Dialog {close} />
{@html data}
<!-- eslint-enable svelte/no-at-html-tags -->
