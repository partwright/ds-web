<script>
  import { CoverCard, Label, Masthead, Panels, Prose, SchemeSwitch, Sheet, StoryHead, SwatchStrip } from '../../components/index.js';

  /** @type {import('../../types.js').ShelfDocument & { schemes: string[] }} */
  let { title, top = '', blurb = '', swatches = [], count = '', schemes, entries } = $props();
</script>

{#snippet switcher()}<SchemeSwitch {schemes} />{/snippet}

<Masthead start={top || undefined} end={switcher} />
<Sheet as="main">
  <StoryHead {title}>
    {#if swatches.length}<SwatchStrip colours={swatches} />{/if}
    {#if blurb}<Prose><p>{blurb}</p></Prose>{/if}
    {#if count}<Label as="p">{count}</Label>{/if}
  </StoryHead>
  <Panels>
    {#each entries as entry (entry.id)}
      <CoverCard
        href="{entry.id}/"
        title={entry.title}
        cover={{ light: entry.light, dark: entry.dark }}
        over={entry.date}
        under={entry.note}
      />
    {/each}
  </Panels>
</Sheet>
