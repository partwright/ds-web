<script>
  import {
    CountBand,
    Door,
    LabelCard,
    Labels,
    Marks,
    Masthead,
    Opening,
    Page,
    Plate,
    Room,
    Rooms,
    SchemeSwitch,
    Tabs,
  } from '../../components/index.js';

  /**
   * Homepage's index: a fixed sheet of tabbed rooms of wall labels, one screen above 720px.
   * @type {import('../../types.js').IndexDocument & {
   *   counts: [string, string],
   *   tabsLabel: string,
   *   archived: string,
   * }}
   */
  let { schemes, wordmark, standfirst, colophon, masthead = ['', ''], plate, groups, door, counts, tabsLabel, archived } = $props();
</script>

{#snippet switcher()}<SchemeSwitch {schemes} />{/snippet}

<Page fixed>
  <Marks />
  <Masthead start={masthead[0] || undefined} middle={masthead[1] || undefined} end={switcher} />
  <Opening {wordmark} {standfirst} {colophon} />
  <CountBand start={counts[0]} end={counts[1]} />
  <Tabs label={tabsLabel} tabs={groups.map((g) => ({ id: g.name, label: g.name }))} />
  <Rooms>
    {#each groups as group, i (group.name)}
      <Room id={group.name} blurb={group.blurb} hidden={i !== 0}>
        <Labels>
          {#each group.items as item (item.name)}
            <LabelCard {...item} archivedLabel={archived} />
          {/each}
        </Labels>
      </Room>
    {/each}
  </Rooms>
  <Plate start={plate} />
</Page>
{#if door}<Door overlay word={door.word} label={door.label} />{/if}
