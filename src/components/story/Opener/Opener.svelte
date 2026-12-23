<script>
  /**
   * A picture that opens the page's viewer: src/client/gallery.js reads the group, the large
   * file, the kind and the caption style from these attributes and steps through the group only.
   * `fill` lays it over its positioned parent, as a comic panel's picture sits behind its words.
   * @type {{
   *   gallery: string,
   *   full?: string,
   *   kind?: import('../../../types.js').StoryKind,
   *   captionStyle?: import('../../../types.js').StoryCaptionStyle,
   *   fill?: boolean,
   *   children: import('svelte').Snippet,
   * }}
   */
  let { gallery, full = '', kind, captionStyle, fill = false, children } = $props();
</script>

<button
  type="button"
  class={['ds-opener', fill && 'ds-opener--fill']}
  data-ds-gallery={gallery}
  data-ds-full={full || undefined}
  data-ds-kind={kind}
  data-ds-caption-style={captionStyle}
>
  {@render children()}
</button>

<style>
  /* The picture stays the picture: no button face, only the pointer saying it opens. */
  .ds-opener {
    display: block;
    width: 100%;
    padding: 0;
    border: 0;
    background: none;
    cursor: zoom-in;
  }

  .ds-opener--fill {
    position: absolute;
    inset: 0;
    height: 100%;
  }
</style>
