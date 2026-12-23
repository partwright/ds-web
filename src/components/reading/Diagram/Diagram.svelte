<script>
  /**
   * A hand-drawn SVG inlined, so the theme colours it in both schemes. `svg` is the checked inner
   * markup of the file (ids already prefixed), drawn with the ds-diagram__* classes; `width` is
   * its viewBox width. It scales with its column down to `minScale` of that, then scrolls.
   * @type {{
   *   svg: string,
   *   viewBox: string,
   *   width: number,
   *   label: string,
   *   minScale?: number,
   *   caption?: string,
   * }}
   */
  let { svg, viewBox, width, label, minScale = 0.75, caption } = $props();
</script>

<figure class="ds-diagram">
  <div class="ds-diagram__scroll">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      {viewBox}
      class="ds-diagram__svg"
      role="img"
      aria-label={label}
      style:max-width="{width}px"
      style:min-width="{width * minScale}px"
    >
      <!-- eslint-disable-next-line svelte/no-at-html-tags -- the pipeline checked the SVG: no script, no handler, no outside reference -->
      {@html svg}
    </svg>
  </div>
  {#if caption}
    <figcaption class="ds-diagram__caption">{caption}</figcaption>
  {/if}
</figure>

<style>
  .ds-diagram {
    margin-inline: 0;
  }

  .ds-diagram__scroll {
    overflow-x: auto;
  }

  .ds-diagram__svg {
    display: block;
    width: 100%;
    height: auto;
    font-family: var(--ds-font-sans);
  }

  .ds-diagram__svg :global(text) {
    fill: var(--ds-text);
    font-size: var(--ds-size-small);
  }

  .ds-diagram__svg :global(.ds-diagram__title) {
    font-weight: var(--ds-weight-strong);
  }

  .ds-diagram__svg :global(.ds-diagram__muted) {
    fill: var(--ds-muted);
  }

  .ds-diagram__svg :global(.ds-diagram__mono) {
    font-family: var(--ds-font-mono);
  }

  .ds-diagram__svg :global(.ds-diagram__box) {
    fill: var(--ds-surface);
    stroke: var(--ds-line);
  }

  .ds-diagram__svg :global(.ds-diagram__box--strong) {
    fill: var(--ds-raised);
    stroke: var(--ds-text);
  }

  .ds-diagram__svg :global(.ds-diagram__group) {
    fill: none;
    stroke: var(--ds-line);
    stroke-dasharray: 4 3;
  }

  .ds-diagram__svg :global(.ds-diagram__edge) {
    fill: none;
    stroke: var(--ds-text);
  }

  .ds-diagram__svg :global(.ds-diagram__edge--soft) {
    stroke: var(--ds-muted);
    stroke-dasharray: 4 3;
  }

  .ds-diagram__svg :global(.ds-diagram__lifeline) {
    stroke: var(--ds-line);
    stroke-dasharray: 2 4;
  }

  .ds-diagram__svg :global(.ds-diagram__head) {
    fill: var(--ds-text);
    stroke: none;
  }

  .ds-diagram__svg :global(.ds-diagram__success) {
    stroke: var(--ds-ok);
  }

  .ds-diagram__svg :global(.ds-diagram__fail) {
    stroke: var(--ds-danger);
  }

  /* accent is ink in the mono theme, so the third hue marks a neutral highlight */
  .ds-diagram__svg :global(.ds-diagram__neutral) {
    stroke: var(--ds-warn);
  }

  .ds-diagram__svg :global(:is(text, .ds-diagram__head).ds-diagram__success) {
    fill: var(--ds-ok);
    stroke: none;
  }

  .ds-diagram__svg :global(:is(text, .ds-diagram__head).ds-diagram__fail) {
    fill: var(--ds-danger);
    stroke: none;
  }

  .ds-diagram__svg :global(:is(text, .ds-diagram__head).ds-diagram__neutral) {
    fill: var(--ds-warn);
    stroke: none;
  }

  .ds-diagram__caption {
    margin-block-start: var(--ds-space-1);
    color: var(--ds-muted);
    font-size: var(--ds-size-small);
  }
</style>
