<script>
  import Label from '../../core/Label/Label.svelte';

  /** @typedef {string | import('svelte').Snippet} Slot */
  /** @type {{ start?: Slot, middle?: Slot, end?: Slot }} */
  let { start, middle, end } = $props();
</script>

<header class="ds-masthead">
  {#each [start, middle, end] as slot, i (i)}
    <span class={['ds-masthead__slot', !slot && 'ds-masthead__slot--blank']}>
      {#if slot}<Label loud>{#if typeof slot === 'function'}{@render slot()}{:else}{slot}{/if}</Label>{/if}
    </span>
  {/each}
</header>

<style>
  /* One three-slot band, each slot held filled or not, so the centre stays centred. Stands on
     the wall's band colours; the slots speak as a loud Label, at the band's ink. */
  .ds-masthead {
    display: grid;
    grid-template-columns: 1fr minmax(0, auto) 1fr;
    align-items: baseline;
    gap: var(--ds-space-2) var(--ds-space-3);
    padding: var(--ds-space-2) var(--ds-gutter);
    background: var(--ds-band);
    color: var(--ds-band-ink);
  }

  /* Every slot pinned to its edge, the first too: a stretched control recentres its label as
     the middle slot's width changes. */
  .ds-masthead__slot:nth-child(1) {
    justify-self: start;
  }

  .ds-masthead__slot:nth-child(2) {
    justify-self: center;
    text-align: center;
  }

  .ds-masthead__slot:nth-child(3) {
    justify-self: end;
    text-align: right;
  }

  /* A control in a slot stands on the band, so it takes the band's ink, and keeps its neighbour off. */
  .ds-masthead__slot :global(.ds-tag) {
    --tag-ink: var(--ds-band-ink);
    --tag-word: var(--tag-ink);
    --tag-ground: transparent;
    margin-inline-end: var(--ds-space-2);
  }

  .ds-masthead__slot :global(button.ds-tag:is(:hover, :focus-visible)) {
    color: var(--ds-band);
  }

  /* Muted is measured against the page, not the band. */
  .ds-masthead :global(.ds-field__label) {
    color: inherit;
  }

  .ds-masthead__slot--blank {
    visibility: hidden;
  }

  /* Underlined by Label, as any link in one; pointed at, it inverts on the band. */
  .ds-masthead :global(a:not([class]):is(:hover, :focus-visible)) {
    background: var(--ds-band-ink);
    color: var(--ds-band);
    text-decoration: none;
  }

  /* Two slots once the middle one goes, or the right one floats centre. */
  @media (max-width: 720px) {
    .ds-masthead {
      grid-template-columns: 1fr auto;
    }

    .ds-masthead__slot:nth-child(2) {
      display: none;
    }
  }
</style>
