<script>
  /** @type {{ src: string, alt: string, caption?: string, svg?: boolean }} */
  let { src, alt, caption, svg = false } = $props();
</script>

<figure class="ds-figure">
  <img class={['ds-figure__img', svg && 'ds-figure__img--svg']} {src} {alt} />
  {#if caption}
    <figcaption class="ds-figure__caption">{caption}</figcaption>
  {/if}
</figure>

<style>
  .ds-figure {
    flex: 1 1 0;
    min-width: 0;
    max-width: 100%;
    margin: 0;
  }

  .ds-figure__img {
    display: block;
    max-width: 100%;
    height: auto;
  }

  /* An SVG with only a viewBox has no size of its own: it takes the column. */
  .ds-figure__img--svg {
    width: 100%;
  }

  .ds-figure__caption {
    margin-block-start: var(--ds-space-1);
    color: var(--ds-muted);
    font-size: var(--ds-size-small);
  }
</style>
