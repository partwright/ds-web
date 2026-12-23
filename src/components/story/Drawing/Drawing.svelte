<script>
  import { drawingMarkup, sig } from '../../../story/layout.js';

  /**
   * A line drawing inlined rather than linked, because an `<img>` cannot see the page's tokens.
   * Its layers wear `ds-drawing__line`, `__hidden` and `__dim`; `fill` makes it as tall as its
   * box, as a comic panel's picture is.
   * @type {{
   *   svg: string,
   *   alt: string,
   *   aspect?: import('../../../types.js').StoryAspect | null,
   *   fill?: boolean,
   * }}
   */
  let { svg, alt, aspect = null, fill = false } = $props();
  // A ratio is data about this picture, not a rule about pictures: the one inline style.
  const box = $derived(aspect ? `aspect-ratio: ${sig(aspect[0], 6)} / ${sig(aspect[1], 6)}` : undefined);
</script>

<!-- eslint-disable svelte/no-at-html-tags -- the words arrive as HTML the Markdown pipeline rendered -->
<div class={['ds-drawing', fill && 'ds-drawing--fill']} role="img" aria-label={alt} style={box}>
  {@html drawingMarkup(svg)}
</div>

<style>
  /* CSS outranks a presentation attribute, so these win over whatever width, height, stroke or
     fill the file was exported with. */
  .ds-drawing :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }

  .ds-drawing--fill,
  .ds-drawing--fill :global(svg) {
    height: 100%;
  }

  /* vector-effect is not inherited, so it goes on the shapes: on the group alone every line
     scales with the drawing, and a plan in metres comes out a fraction of a pixel wide. */
  .ds-drawing :global(.ds-drawing__line *),
  .ds-drawing :global(.ds-drawing__hidden *) {
    vector-effect: non-scaling-stroke;
  }

  /* One hairline for every layer: at twice the weight a thumbnail fills a plan's paired wall
     lines in solid. Colour, not weight, tells the lines from their dimensions. */
  .ds-drawing :global(.ds-drawing__line) {
    fill: none;
    stroke: var(--ds-text);
    stroke-width: var(--ds-hairline);
  }

  .ds-drawing :global(.ds-drawing__hidden) {
    fill: none;
    stroke: var(--ds-muted);
    stroke-width: var(--ds-hairline);
    stroke-dasharray: var(--ds-dot-pitch) var(--ds-dot);
  }

  /* Dimensions arrive as filled outlines, so they are filled and never stroked; faded towards the
     ground so they annotate the lines without outshouting them, in either scheme. */
  .ds-drawing :global(.ds-drawing__dim) {
    opacity: 0.55;
    fill: var(--ds-muted);
    stroke: none;
  }
</style>
