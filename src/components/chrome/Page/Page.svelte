<script>
  /**
   * @type {{
   *   fixed?: boolean,
   *   children: import('svelte').Snippet,
   * }}
   */
  let { fixed = false, children } = $props();
</script>

<div class={['ds-page', fixed && 'ds-page--fixed']}>
  <article class="ds-page__sheet">
    {@render children()}
  </article>
</div>

<style>
  /* A sheet on a wall. The wall is the band, the one inverted surface a theme owns, so the
     masthead and the wall are the same pair of colours; the trim hairline keeps them apart. */
  .ds-page {
    display: flex;
    justify-content: center;
    min-height: 100dvh;
    padding: var(--ds-gutter);
    background: var(--ds-band);
    color: var(--ds-text);
    font-family: var(--ds-font-sans);
    line-height: var(--ds-leading);
  }

  /* One screen: a tab strip picks a section instead of scrolling past five. */
  .ds-page--fixed {
    height: 100dvh;
    min-height: 0;
    overflow: hidden;
  }

  .ds-page__sheet {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    /* A flex item is as wide as its widest unbreakable content by default: a diagram's minimum
       width pushed the sheet off a phone's screen. */
    min-width: 0;
    max-width: var(--ds-sheet-max);
    background: var(--ds-bg);
    border: var(--ds-hairline) solid var(--ds-line);
  }

  .ds-page--fixed .ds-page__sheet {
    min-height: 0;
  }

  /* Over the sheet, so the grain sits on the ink. */
  .ds-page__sheet::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image: var(--ds-grain);
    opacity: var(--ds-grain-opacity);
    mix-blend-mode: var(--ds-grain-blend);
  }

  /* A phone scrolls like a phone. */
  @media (max-width: 720px) {
    .ds-page--fixed {
      height: auto;
      min-height: 100dvh;
      overflow: visible;
    }
  }
</style>
