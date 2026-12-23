<script>
  import { isShort, panelRatios } from '../../../story/layout.js';
  import { Layout } from '../../../story/model.js';
  import Label from '../../core/Label/Label.svelte';
  import Drawing from '../Drawing/Drawing.svelte';
  import Inset from '../Inset/Inset.svelte';
  import Opener from '../Opener/Opener.svelte';
  import StoryPage from '../StoryPage/StoryPage.svelte';

  /**
   * One row of a comic on a three-cell grid: panels one to three cells wide, the words in boxes
   * over each picture, the first top left and the last bottom right. `aspect` is one cell's
   * shape, square without one. Below 60rem of its own width the row goes one beat per line. A
   * row takes no number, and consecutive rows sit a gutter apart without the hairline.
   * @type {import('../../../types.js').StorySection & {
   *   aspect?: import('../../../types.js').StoryAspect | null,
   *   panels: import('../../../types.js').StoryPanel[],
   * }}
   */
  let { aspect = null, panels, ...page } = $props();

  /** @param {import('../../../types.js').StoryPanel} panel */
  function ratios(panel) {
    const { wide, narrow } = panelRatios(panel.span ?? 1, aspect);
    // Ratios, as a figure's aspect is: data about this row, not a rule about rows.
    return `--ds-comic-wide: ${wide}; --ds-comic-narrow: ${narrow}`;
  }
</script>

<!-- eslint-disable svelte/no-at-html-tags -- the words arrive as HTML the Markdown pipeline rendered -->
<StoryPage layout={Layout.COMIC} {...page}>
  {#snippet media()}
    <div class="ds-comic-row">
      <div class="ds-comic-row__panels">
        {#each panels as panel (panel.key)}
          {@const boxes = panel.boxes ?? []}
          <figure
            class={[
              'ds-comic-row__panel',
              `ds-comic-row__panel--span${panel.span ?? 1}`,
              !boxes.length && 'ds-comic-row__panel--silent',
            ]}
            style={ratios(panel)}
          >
            <div class="ds-comic-row__body">
              {#snippet picture()}
                {#if panel.svg}
                  <div class="ds-comic-row__picture"><Drawing svg={panel.svg} alt={panel.alt} fill /></div>
                {:else}
                  <img
                    class="ds-comic-row__picture"
                    src={panel.src}
                    alt={panel.alt}
                    loading={panel.eager ? undefined : 'lazy'}
                  />
                {/if}
              {/snippet}
              {#if panel.gallery}
                <!-- Behind the boxes, so a tap on the words reads them and a tap on the drawing opens it. -->
                <Opener gallery={panel.gallery} full={panel.full} kind={panel.kind} captionStyle={panel.captionStyle} fill
                  >{@render picture()}</Opener
                >
              {:else}
                {@render picture()}
              {/if}
              {#if panel.inset}
                <Inset src={panel.inset.src} alt={panel.inset.alt} id="{panel.key}-inset" />
              {/if}
              {#each boxes as box, i (i)}
                {@const label = i === 0 ? (panel.label ?? '') : ''}
                <p
                  class={[
                    'ds-comic-row__box',
                    i === 0 ? 'ds-comic-row__box--first' : 'ds-comic-row__box--last',
                    isShort(label, box.words) && 'ds-comic-row__box--short',
                  ]}
                >
                  {#if label}<Label>{label}</Label>{/if}{@html box.html}
                </p>
              {/each}
            </div>
          </figure>
        {/each}
      </div>
    </div>
  {/snippet}
</StoryPage>

<style>
  /* A container, so a row folds by its own width wherever it is embedded. */
  .ds-comic-row {
    container: ds-comic-row / inline-size;
  }

  /* Wrapping, so a phone can fold a row; a short row centres. */
  .ds-comic-row__panels {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--ds-space-2);
  }

  /* Panels in a row stretch to the tallest, so a row stays a row. */
  .ds-comic-row__panel {
    --comic-cell: calc((100% - 2 * var(--ds-space-2)) / 3);
    display: flex;
    flex-direction: column;
    flex: 0 0 auto;
    margin: 0;
    border: var(--ds-hairline) solid var(--ds-line);
    background: var(--ds-surface);
  }

  .ds-comic-row__panel--span1 {
    flex-basis: var(--comic-cell);
  }

  .ds-comic-row__panel--span2 {
    flex-basis: calc(2 * var(--comic-cell) + var(--ds-space-2));
  }

  .ds-comic-row__panel--span3 {
    flex-basis: 100%;
  }

  /* The boxes are in the grid and the picture is behind it: a panel grows to fit its words
     rather than letting them run off it or into each other, which boxes positioned over a fixed
     frame did between phone and desktop width. */
  .ds-comic-row__body {
    position: relative;
    display: grid;
    grid-template:
      'first' auto
      '.' minmax(var(--ds-space-2), 1fr)
      'last' auto / minmax(0, 1fr);
    flex: 1 0 auto;
    aspect-ratio: var(--ds-comic-wide);
  }

  .ds-comic-row__picture {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .ds-comic-row__box {
    position: relative;
    max-width: min(40ch, 100%);
    margin: 0;
    padding: var(--ds-space-1) var(--ds-space-2) var(--ds-space-2);
    border: 0 solid var(--ds-line);
    background: var(--ds-bg);
    font-family: var(--ds-font-sans);
    line-height: var(--ds-leading);
  }

  .ds-comic-row__box--first {
    grid-area: first;
    justify-self: start;
    border-width: 0 var(--ds-hairline) var(--ds-hairline) 0;
  }

  .ds-comic-row__box--last {
    grid-area: last;
    justify-self: end;
    border-width: var(--ds-hairline) 0 0 var(--ds-hairline);
  }

  /* A thumb flush in the corner, not a share of the panel: a share of a whole row is a second
     picture. Faint until the reader comes to the panel, so the drawing reads first; the first
     box keeps clear of it, so it never covers words. */
  .ds-comic-row__panel :global(.ds-inset) {
    inset-block-start: 0;
    inset-inline-end: 0;
    width: var(--ds-space-8);
    border-width: 0 0 var(--ds-hairline) var(--ds-hairline);
    opacity: 0.15;
    transition: opacity 0.3s;
  }

  .ds-comic-row__panel:hover :global(.ds-inset),
  .ds-comic-row__panel :global(.ds-inset:focus-visible) {
    opacity: 1;
  }

  @media (hover: none) {
    .ds-comic-row__panel :global(.ds-inset) {
      opacity: 1;
    }
  }

  .ds-comic-row__panel:has(:global(.ds-inset)) .ds-comic-row__box--first {
    max-width: min(40ch, 100% - var(--ds-space-8) - 2 * var(--ds-space-2));
  }

  .ds-comic-row__box > :global(.ds-label) {
    display: block;
    margin-block-end: var(--ds-space-1);
  }

  /* A phone, or a row embedded narrower than three readable cells: one beat per line. Words over
     a narrow picture hide it and words under it read as a blog, so a long box straddles the
     picture's edge, the first over its top on the left, the last under its bottom on the right.
     A short box still sits inside its corner. A silent panel stays half width after a longer
     pause, the gutter as time. */
  @container ds-comic-row (max-width: 60rem) {
    .ds-comic-row__panels {
      row-gap: var(--ds-space-6);
    }

    .ds-comic-row__panel--span1,
    .ds-comic-row__panel--span2 {
      flex-basis: 100%;
    }

    .ds-comic-row__panel--silent {
      flex-basis: calc((100% - var(--ds-space-2)) / 2);
      margin-block-start: var(--ds-space-6);
    }

    .ds-comic-row__panel {
      border: 0;
      background: none;
    }

    .ds-comic-row__body {
      grid-template: 'first' auto 'picture' auto 'last' auto / minmax(0, 1fr);
      aspect-ratio: auto;
    }

    .ds-comic-row__picture {
      position: static;
      grid-area: picture;
      height: auto;
      aspect-ratio: var(--ds-comic-narrow);
      border: var(--ds-hairline) solid var(--ds-line);
    }

    .ds-comic-row__panel :global(.ds-inset) {
      grid-area: picture;
      position: relative;
      justify-self: end;
      align-self: start;
      margin: var(--ds-hairline);
    }

    .ds-comic-row__box {
      max-width: min(40ch, 100% - var(--ds-space-6));
      border-width: var(--ds-hairline);
    }

    .ds-comic-row__box--first {
      margin-block-end: calc(-1 * var(--ds-space-6));
    }

    .ds-comic-row__box--last {
      margin-block-start: calc(-1 * var(--ds-space-6));
    }

    .ds-comic-row__box--short {
      grid-area: picture;
      margin: var(--ds-space-2);
    }

    .ds-comic-row__box--short.ds-comic-row__box--first {
      align-self: start;
    }

    .ds-comic-row__box--short.ds-comic-row__box--last {
      align-self: end;
    }

    .ds-comic-row__panel:has(:global(.ds-inset)) .ds-comic-row__box--first {
      max-width: min(40ch, 100% - var(--ds-space-8) - var(--ds-space-2));
    }
  }
</style>
