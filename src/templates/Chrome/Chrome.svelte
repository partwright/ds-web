<script>
  import { CountBand, Marks, Masthead, Opening, Page, Plate, SchemeSwitch, Sheet, Spec } from '../../components/index.js';
  import { inline } from '../../markdown/prose.js';

  /**
   * The shell around a page's body: the fragment as HTML, or `children` when a template composes
   * it in place. `bar` runs the sheet's width above it, where a tab strip sits.
   * @type {import('../../types.js').ChromeDocument & { children?: import('svelte').Snippet, bar?: import('svelte').Snippet }}
   */
  let {
    fragment = '',
    title,
    standfirst = '',
    colophon = '',
    kind = '',
    count,
    place = false,
    facts = [],
    neighbours = {},
    schemes = [],
    site,
    children,
    bar,
  } = $props();
  // An explainer's lede is written as Markdown, so a code span reads as code, not backticks.
  const standfirstHtml = $derived(inline(standfirst));
</script>

<!-- eslint-disable svelte/no-at-html-tags -- the fragment, the rendered standfirst, the colophon and the facts' values arrive as HTML a template rendered -->
{#snippet home()}<a href={site?.href}>{site?.label}</a>{/snippet}
{#snippet switcher()}<SchemeSwitch {schemes} />{/snippet}
{#snippet lede()}{@html standfirstHtml}{/snippet}
{#snippet note()}{@html colophon}{/snippet}
{#snippet link(/** @type {import('../../types.js').ChromeLink | undefined} */ to, /** @type {string} */ rel)}
  {#if to}<a href={to.href} {rel}>{to.label}</a>{/if}
{/snippet}
{#snippet prev()}{@render link(neighbours.prev, 'prev')}{/snippet}
{#snippet up()}{@render link(neighbours.up, 'up')}{/snippet}
{#snippet next()}{@render link(neighbours.next, 'next')}{/snippet}

<Page>
  <Marks />
  <Masthead start={site ? home : undefined} middle={kind || undefined} end={schemes.length ? switcher : undefined} />
  <Opening title wordmark={title} standfirst={standfirst ? lede : undefined} colophon={colophon ? note : undefined} />
  {#if facts.length}
    <Sheet>
      <Spec>
        {#each facts as [key, value] (key)}
          <dt>{key}</dt>
          <dd>{@html value}</dd>
        {/each}
      </Spec>
    </Sheet>
  {/if}
  {#if count}<CountBand start={count[0]} end={count[1]} {place} />{/if}
  {@render bar?.()}
  <Sheet as="main">
    {#if children}{@render children()}{:else}{@html fragment}{/if}
  </Sheet>
  <Plate
    start={neighbours.prev ? prev : undefined}
    middle={neighbours.up ? up : undefined}
    end={neighbours.next ? next : undefined}
  />
</Page>
