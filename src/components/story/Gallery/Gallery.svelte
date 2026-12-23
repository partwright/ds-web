<script module>
  /** The bar's parts; `src/client/gallery.js` finds each by `data-ds-gallery-<part>`. */
  export const GalleryPart = Object.freeze({
    PREV: /** @type {'prev'} */ ('prev'),
    COUNTER: /** @type {'counter'} */ ('counter'),
    CAPTION: /** @type {'caption'} */ ('caption'),
    NEXT: /** @type {'next'} */ ('next'),
    CLOSE: /** @type {'close'} */ ('close'),
  });

  // Steppers either side of where you are and what it is, then the way out.
  /** @type {ReadonlyArray<import('../../../types.js').GalleryPart>} */
  export const GALLERY_PARTS = Object.freeze([
    GalleryPart.PREV,
    GalleryPart.COUNTER,
    GalleryPart.CAPTION,
    GalleryPart.NEXT,
    GalleryPart.CLOSE,
  ]);

  /** @type {Readonly<import('../../../types.js').GalleryWords>} */
  export const GALLERY_WORDS = Object.freeze({ prev: 'prev', next: 'next', close: 'close', of: '{i} of {n}' });
</script>

<script>
  import Tag from '../../core/Tag/Tag.svelte';

  /**
   * The page's one picture viewer: a dialog stepping through the pictures of one gallery group,
   * opened by a Media with `gallery`. `parts` orders the bar and drops what it leaves out; a
   * snippet replaces a part and must carry its `data-ds-gallery-<part>` attribute. `still` draws
   * the viewer in place, filled, for a reference page or a document about it.
   * @type {{
   *   parts?: ReadonlyArray<import('../../../types.js').GalleryPart>,
   *   words?: Partial<import('../../../types.js').GalleryWords>,
   *   still?: { src: string, alt: string, caption?: string, captionStyle?: import('../../../types.js').StoryCaptionStyle, kind?: import('../../../types.js').StoryKind, at: number, count: number },
   *   prev?: import('svelte').Snippet,
   *   counter?: import('svelte').Snippet,
   *   caption?: import('svelte').Snippet,
   *   next?: import('svelte').Snippet,
   *   close?: import('svelte').Snippet,
   * }}
   */
  let { parts = GALLERY_PARTS, words = {}, still, ...slots } = $props();
  const said = $derived({ ...GALLERY_WORDS, ...words });
  const counted = $derived(
    still ? said.of.replace('{i}', String(still.at)).replace('{n}', String(still.count)) : '',
  );
  const style = $derived(still?.captionStyle ?? 'label');
  // The client writes the opened picture's kind here; a still one carries its own.
  const kind = $derived(still?.kind);
</script>

{#snippet bar()}
  <div class="ds-gallery__bar">
    {#each parts as part (part)}
      {#if slots[part]}
        {@render slots[part]()}
      {:else if part === GalleryPart.COUNTER}
        <span class="ds-gallery__counter" data-ds-gallery-counter>{counted}</span>
      {:else if part === GalleryPart.CAPTION}
        <!-- eslint-disable-next-line svelte/no-at-html-tags -- a caption arrives as the HTML its figure wears -->
        <p class="ds-gallery__caption" data-ds-gallery-caption data-style={style} hidden={still ? !still.caption || style === 'none' : true}>{@html still?.caption ?? ''}</p>
      {:else}
        <Tag button {...{ [`data-ds-gallery-${part}`]: '' }}>{said[part]}</Tag>
      {/if}
    {/each}
  </div>
{/snippet}

{#if still}
  <div class="ds-gallery ds-gallery--still">
    <div class="ds-gallery__stage" data-kind={kind}><img src={still.src} alt={still.alt} /></div>
    {@render bar()}
  </div>
{:else}
  <dialog class="ds-gallery" data-ds-gallery-view data-ds-gallery-of={said.of}>
    <div class="ds-gallery__stage" data-ds-gallery-stage data-kind={kind}></div>
    {@render bar()}
  </dialog>
{/if}

<style>
  /* One frame for every picture, so stepping never jumps: the screen's width up to a cap, a
     landscape height short of the screen's; the picture fits inside whatever its shape. */
  .ds-gallery {
    --gallery-width: min(96vw, 56rem);
    width: var(--gallery-width);
    height: min(92dvh, calc(var(--gallery-width) * 0.8 + 4em));
    max-width: none;
    max-height: none;
    padding: var(--ds-space-3);
    overflow: hidden;
    border: var(--ds-hairline) solid var(--ds-line);
    background: var(--ds-bg);
    color: var(--ds-text);
    font-family: var(--ds-font-sans);
  }

  .ds-gallery[open],
  .ds-gallery--still {
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
    gap: var(--ds-space-2);
  }

  .ds-gallery--still {
    width: 100%;
    height: auto;
    aspect-ratio: 5 / 4;
  }

  .ds-gallery::backdrop {
    background: var(--ds-bg);
    opacity: 0.9;
  }

  .ds-gallery__stage {
    display: grid;
    min-height: 0;
    place-items: center;
  }

  .ds-gallery__stage > :global(*) {
    width: 100%;
    height: 100%;
    min-height: 0;
  }

  .ds-gallery__stage :global(img) {
    object-fit: contain;
  }

  .ds-gallery__stage[data-kind='drawing'] :global(img) {
    filter: var(--ds-drawing-filter);
  }

  .ds-gallery__stage[data-kind='shot'] :global(img) {
    background: var(--ds-mat);
  }

  /* Steppers at the ends, where you are and what it is between them; the parts are found by
     attribute, so a reordered bar reads the same. */
  /* Tops, not baselines: a label caption and a prose one sit on different baselines, and the
     steppers would follow them. */
  .ds-gallery__bar {
    display: flex;
    flex-wrap: wrap;
    align-items: start;
    gap: var(--ds-space-2) var(--ds-space-3);
  }

  .ds-gallery__counter {
    color: var(--ds-muted);
    font-size: var(--ds-label-size);
    font-variant-numeric: tabular-nums;
    letter-spacing: var(--ds-label-track);
    text-transform: uppercase;
    white-space: nowrap;
  }

  /* The caption takes the slack; three lines at most, so the picture keeps the frame. Its box is
     three prose lines tall whatever it holds, and an empty one keeps its place, so the bar and
     its steppers never move between pictures. */
  .ds-gallery__caption {
    flex: 1 1 12em;
    min-width: 0;
    height: calc(3 * var(--ds-leading) * var(--ds-size-base));
    margin: 0;
    color: var(--ds-muted);
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
  }

  /* Too narrow for one row, where the steppers break depends on which are shown: the caption
     takes its own row above them, so the controls share one row on every picture. */
  @media (max-width: 40rem) {
    .ds-gallery__caption {
      flex-basis: 100%;
      order: -1;
    }
  }

  /* A part's own display would otherwise outrank the hidden attribute: a stepper in a group of
     one, a caption the picture has none of. */
  .ds-gallery__bar > :global([hidden]) {
    display: none;
  }

  .ds-gallery__bar > .ds-gallery__caption[hidden] {
    display: -webkit-box;
    visibility: hidden;
  }

  .ds-gallery__caption[data-style='label'] {
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    line-height: 1.3;
    text-transform: uppercase;
  }

  /* A sentence or two is read, not glanced at: body ink at the measure. A caption kept off the
     page is one the page could not spare room for, so it reads as prose too. */
  .ds-gallery__caption:is([data-style='prose'], [data-style='viewer']) {
    max-width: var(--ds-measure);
    color: var(--ds-muted);
    font-size: var(--ds-size-base);
    line-height: var(--ds-leading);
  }

  .ds-gallery__caption :global(a) {
    color: inherit;
  }
</style>
