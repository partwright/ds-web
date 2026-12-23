<script>
  import { Code, DialogEntry, Section, SourceView, Table } from '../../components/index.js';
  import Blocks from './Blocks.svelte';

  /**
   * One page: its Section, its blocks, and the dialog entries it opened first. Entries ride in
   * the page so `parts.json` carries them; the dialog finds a template anywhere on the page.
   * @type {{
   *   page: import('../../types.js').ReadingPage,
   *   top?: 'h1' | 'h2',
   *   measure?: 'wide' | 'theme',
   *   hidden?: boolean,
   * }}
   */
  let { page, top = 'h2', measure = 'wide', hidden = false } = $props();
</script>

<Section id={page.id} title={page.title} overview={page.overview} lede={page.lede} {top} {measure} {hidden}>
  <Blocks blocks={page.blocks} />
  {#each page.entries as entry (entry.key)}
    {@const body = entry.body}
    <DialogEntry key={entry.key} title={entry.title} doc={body.kind === 'doc'} page={body.kind === 'page'}>
      {#if body.kind === 'doc'}
        <Blocks blocks={body.blocks} />
      {:else if body.kind === 'page'}
        <Section bare {measure}><Blocks blocks={body.blocks} /></Section>
      {:else if body.kind === 'table'}
        <Table head={body.head} rows={body.rows} compact />
      {:else if body.kind === 'source'}
        <SourceView lines={body.lines} first={body.first} />
      {:else}
        <Code block tokens={body.tokens} />
      {/if}
    </DialogEntry>
  {/each}
</Section>
