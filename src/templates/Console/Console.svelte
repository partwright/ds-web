<script>
  import { Board, Code, Deck, Dialog, DialogEntry, Fold, Knobs, Masthead, Readout, Refresh, SchemeSwitch, Sheet, Spec, Table, Tabs, Tag, Text } from '../../components/index.js';
  import { escape } from '../../highlight/highlight.js';

  /** @type {import('../../types.js').ConsoleDocument & { schemes: string[] }} */
  let { title, place = '', refresh = 0, notice, readouts = [], knobs, folds = [], tabs = [], tabsLabel = title, dialogs = [], close = 'Close', schemes } = $props();
</script>

{#snippet switcher()}<SchemeSwitch {schemes} />{/snippet}

{#snippet blocks(/** @type {import('../../types.js').ConsoleBlock[]} */ list)}
  {#each list as block, i (i)}
    {#if block.kind === 'table'}
      <Table head={block.head} rows={block.rows.map((row) => row.map(escape))} labels={block.labels} />
    {:else if block.kind === 'spec'}
      <Spec rows={block.rows} />
    {:else if block.kind === 'form'}
      <Knobs {...block.form} />
    {:else if block.kind === 'code'}
      <Code block text={block.text} language={block.language} wrap={block.wrap} />
    {:else if block.kind === 'fold'}
      <Fold nested title={block.title} note={block.note} open={block.open} raw={block.raw} rawLabel={block.rawLabel}>{@render blocks(block.blocks)}</Fold>
    {:else}
      <Text as="p">{block.text}</Text>
    {/if}
  {/each}
{/snippet}

{#snippet board(/** @type {import('../../types.js').ConsoleReadout[]} */ list, /** @type {string} */ id)}
  <Refresh {id} every={refresh}>
    <Board>
      {#each list as readout, i (i)}
        <Readout {...readout} />
      {/each}
    </Board>
  </Refresh>
{/snippet}

{#snippet outcome()}
  <Refresh id="notice" every={refresh}>
    {#if notice}<p><Tag tone={notice.tone}>{notice.label}</Tag> <Text>{notice.text}</Text></p>{/if}
  </Refresh>
{/snippet}

{#snippet rest(/** @type {import('../../types.js').ConsolePart} */ part)}
  {#if part.knobs}<Knobs {...part.knobs} primary />{/if}
  <div>
    {#each part.folds ?? [] as fold (fold.id)}
      <Fold id={fold.id} title={fold.title} open={fold.open}>
        {#if fold.live}
          <Refresh id={fold.id} every={refresh}>{@render blocks(fold.blocks)}</Refresh>
        {:else}
          {@render blocks(fold.blocks)}
        {/if}
      </Fold>
    {/each}
  </div>
{/snippet}

{#snippet deck(/** @type {{ id: string } & import('../../types.js').ConsolePart} */ part)}
  <Deck>
    {#if part.readouts?.length}{@render board(part.readouts, `readouts-${part.id}`)}{/if}
    {@render rest(part)}
  </Deck>
{/snippet}

<Masthead start={title} middle={place || undefined} end={switcher} />
{#if tabs.length}<Tabs {tabs} label={tabsLabel} />{/if}
<Sheet as="main">
  {#if tabs.length}
    <!-- Once, above every tab: a post comes back to whichever one is open. -->
    {@render outcome()}
    {#each tabs as tab, i (tab.id)}
      <section id={tab.id} aria-label={tab.label} hidden={i !== 0} data-ds-tab-group={tab.tabs ? '' : undefined}>
        {#if tab.tabs}
          {#if tab.readouts?.length}<Deck>{@render board(tab.readouts, `readouts-${tab.id}`)}</Deck>{/if}
          <Tabs nested tabs={tab.tabs} label={tab.label} />
          {#each tab.tabs as inner, k (inner.id)}
            <section id={inner.id} aria-label={inner.label} hidden={k !== 0}>{@render deck(inner)}</section>
          {/each}
        {:else}
          {@render deck(tab)}
        {/if}
      </section>
    {/each}
  {:else}
    <Deck>
      {@render board(readouts, 'readouts')}
      {@render outcome()}
      {@render rest({ knobs, folds })}
    </Deck>
  {/if}
</Sheet>
<!-- Always there, empty or not: a consumer's script may bring an entry in later. -->
<Dialog {close}>
  {#each dialogs as entry (entry.key)}
    <DialogEntry key={entry.key} title={entry.title} narrow open={entry.open}>{@render blocks(entry.blocks)}</DialogEntry>
  {/each}
</Dialog>
