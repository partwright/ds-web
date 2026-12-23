<script>
  import * as components from '../../components/index.js';
  import {
    Aside,
    Cols,
    Demo,
    Diagram,
    Figure,
    Figures,
    LiveFrame,
    Minutes,
    MoreLinks,
    Table,
    Tree,
    Code,
  } from '../../components/index.js';
  import Blocks from './Blocks.svelte';

  /** @typedef {import('../../types.js').Block} Block */

  /**
   * A page's block tree, one component per block. Inline HTML in a block was rendered by the
   * pipeline from tokens and components, never taken from input as markup.
   * @type {{ blocks: Block[] }}
   */
  let { blocks } = $props();

  /** @param {string} name */
  const named = (name) =>
    /** @type {import('svelte').Component<Record<string, unknown>>} */ (
      /** @type {Record<string, unknown>} */ (components)[name]
    );
</script>

<!-- eslint-disable svelte/no-at-html-tags -- inline HTML the pipeline rendered at build time -->
{#each blocks as block, i (i)}
  {#if block.type === 'paragraph'}
    {#if block.tight}{@html block.html}{:else}<p>{@html block.html}</p>{/if}
  {:else if block.type === 'heading'}
    <svelte:element this={`h${block.level}`}>{@html block.html}</svelte:element>
  {:else if block.type === 'list'}
    <svelte:element this={block.ordered ? 'ol' : 'ul'} start={block.start}>
      {#each block.items as item, k (k)}<li><Blocks blocks={item} /></li>{/each}
    </svelte:element>
  {:else if block.type === 'quote'}
    <blockquote><Blocks blocks={block.blocks} /></blockquote>
  {:else if block.type === 'rule'}
    <hr />
  {:else if block.type === 'html'}
    {@html block.html}
  {:else if block.type === 'table'}
    <Table head={block.head} rows={block.rows} labels={block.labels} />
  {:else if block.type === 'figures'}
    <Figures row={block.row}>
      {#each block.figures as figure, k (k)}<Figure {...figure} />{/each}
    </Figures>
  {:else if block.type === 'cols'}
    <!-- Two halves at most, which the pipeline enforces: a snippet per half, since Cols takes
         snippets and a snippet cannot be made per column at render time. -->
    {#snippet first()}<Blocks blocks={block.columns[0]} />{/snippet}
    {#snippet second()}<Blocks blocks={block.columns[1]} />{/snippet}
    <Cols columns={block.columns.length > 1 ? [first, second] : [first]} />
  {:else if block.type === 'demo'}
    <Demo name={block.name} ruled={block.ruled} />
  {:else if block.type === 'more'}
    <MoreLinks links={block.links} />
  {:else if block.type === 'aside'}
    <Aside entry={block.entry} summary={block.summary} label={block.label} more={block.more} />
  {:else if block.type === 'minutes'}
    <Minutes minutes={block.minutes} words={block.words} />
  {:else if block.type === 'tree'}
    <Tree name={block.name} rows={block.rows} />
  {:else if block.type === 'diagram'}
    <Diagram {...block} />
  {:else if block.type === 'live'}
    <LiveFrame code={block.code} lines={block.lines} title={block.title} styles={block.styles} />
  {:else if block.type === 'code'}
    <Code block wrap={block.wrap} language={block.lang || undefined} tokens={block.tokens} />
  {:else if block.type === 'component'}
    {@const Found = named(block.name)}
    <Found {...block.props} />
  {/if}
{/each}
<!-- eslint-enable svelte/no-at-html-tags -->
