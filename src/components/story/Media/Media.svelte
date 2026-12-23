<script>
  import { sig } from '../../../story/layout.js';
  import { CaptionStyle, Kind } from '../../../story/model.js';
  import Label from '../../core/Label/Label.svelte';
  import Drawing from '../Drawing/Drawing.svelte';
  import Inset from '../Inset/Inset.svelte';
  import Opener from '../Opener/Opener.svelte';

  /**
   * One picture: an image, or a drawing inlined when `svg` holds its markup, with an optional
   * inset and caption. `cover` is the opening page's, the one picture allowed to be tall. With a
   * `gallery`, the picture opens the page's viewer, which steps through that group only.
   * @type {import('../../../types.js').StoryPicture & { cover?: boolean }}
   */
  let {
    src,
    alt,
    aspect = null,
    caption = '',
    inset = null,
    svg,
    eager = false,
    key,
    kind = Kind.PHOTO,
    full = '',
    gallery = false,
    captionStyle,
    cover = false,
  } = $props();
  // Ratios are the only inline style a page carries: data about this picture, and a class per
  // ratio would be a stylesheet that grows with the archive.
  const box = $derived(aspect ? `aspect-ratio: ${sig(aspect[0], 6)} / ${sig(aspect[1], 6)}` : undefined);
  // The viewer clones the figure's caption, so a viewer-only one stays in the markup, hidden. A
  // picture that opens no viewer would lose it, so there it shows.
  const offPage = $derived(Boolean(gallery) && captionStyle === CaptionStyle.VIEWER);
</script>

{#snippet picture()}
  {#if svg}
    <Drawing {svg} {alt} {aspect} />
  {:else}
    <img class="ds-media__img" {src} {alt} loading={eager ? undefined : 'lazy'} style={box} />
  {/if}
{/snippet}

<!-- eslint-disable svelte/no-at-html-tags -- the words arrive as HTML the Markdown pipeline rendered -->
<figure class={['ds-media', cover && 'ds-media--cover', kind !== Kind.PHOTO && `ds-media--${kind}`]}>
  {#if gallery}
    <Opener {gallery} {full} {kind} {captionStyle}>{@render picture()}</Opener>
  {:else}
    {@render picture()}
  {/if}
  {#if inset}
    <Inset src={inset.src} alt={inset.alt} id="{key}-inset" />
  {/if}
  {#if caption && offPage}
    <figcaption hidden>{@html caption}</figcaption>
  {:else if caption}
    <Label as="figcaption">{@html caption}</Label>
  {/if}
</figure>

<style>
  .ds-media {
    position: relative;
    margin: 0;
  }

  /* A declared ratio is honoured by cropping, never by stretching: a panel drawn at 4:3 and
     placed in a 1:1 strip loses its edges and keeps its lines. */
  .ds-media__img {
    display: block;
    width: 100%;
    height: auto;
    object-fit: cover;
  }

  /* Even the cover stops short of the fold, so the title is on the first screen with it. Sized
     by its own shape under both caps, it narrows rather than cropping: the lead picture is shown
     whole. */
  .ds-media--cover .ds-media__img {
    width: auto;
    max-width: 100%;
    max-height: 70vh;
    object-fit: contain;
  }

  /* A line render on white turns negative in the dark, hues turned back, so it never glares. */
  .ds-media--drawing .ds-media__img {
    filter: var(--ds-drawing-filter);
  }

  /* A screenshot with its ground cleared sits on the mat: white paper, or the page at night. */
  .ds-media--shot .ds-media__img {
    background: var(--ds-mat);
  }

  .ds-media > :global(.ds-label) {
    margin-block-start: var(--ds-space-1);
  }
</style>
