<script>
  /**
   * The real thing in a picture's top corner, opened full size by the `popover` attribute, so
   * the page ships no script for it. `id` names the popover and is unique on the page.
   * @type {{ src: string, alt: string, id: string }}
   */
  let { src, alt, id } = $props();
</script>

<button type="button" class="ds-inset" popovertarget={id} aria-label="Show full size: {alt}">
  <img {src} alt="" loading="lazy" />
</button>
<div class="ds-inset__full" {id} popover="auto">
  <img {src} {alt} loading="lazy" />
</div>

<style>
  /* Above whatever else the corner holds, a caption box included, rather than moving anything
     out of its way. */
  .ds-inset {
    position: absolute;
    inset-block-start: var(--ds-space-2);
    inset-inline-end: var(--ds-space-2);
    z-index: 1;
    width: 18%;
    padding: 0;
    border: var(--ds-hairline) solid var(--ds-line);
    background: var(--ds-bg);
    cursor: zoom-in;
  }

  .ds-inset img {
    display: block;
    width: 100%;
    height: auto;
  }

  /* In the top layer, centred, dismissed by a click outside or Escape; as large as the screen
     allows and never cropped. */
  .ds-inset__full {
    padding: 0;
    border: var(--ds-hairline) solid var(--ds-line);
    background: var(--ds-bg);
  }

  /* A width of its own: the picture loads only once opened, and a drawing may have no size at
     all, either of which would open an empty box. */
  .ds-inset__full img {
    display: block;
    width: min(48rem, calc(100vw - 2 * var(--ds-gutter)));
    height: auto;
    max-height: 85vh;
    object-fit: contain;
  }
</style>
