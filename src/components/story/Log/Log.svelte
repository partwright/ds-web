<script>
  import { Fit, Layout } from '../../../story/model.js';
  import Label from '../../core/Label/Label.svelte';
  import PictureRow from '../PictureRow/PictureRow.svelte';
  import StoryPage from '../StoryPage/StoryPage.svelte';

  /**
   * One entry of a build log: the version large in a rail that holds still while the entry
   * scrolls, its date under it, then the heading, a row of pictures at one height and the prose.
   * Versions collapsed into one entry show the first small beside the last, so the rail keeps
   * its width. `pending` is the entry still to come: heading and number both muted.
   * @type {import('../../../types.js').StorySection & {
   *   version: import('../../../types.js').StoryVersion,
   *   date?: string,
   *   pending?: boolean,
   *   media?: import('../../../types.js').StoryPicture[],
   *   aspect?: import('../../../types.js').StoryAspect | null,
   *   mark?: string,
   * }}
   */
  let { version, date = '', pending = false, media: pictures = [], aspect = null, mark = 'v', ...page } = $props();
</script>

<StoryPage layout={Layout.LOG} {pending} {...page}>
  {#snippet rail()}
    <div class={['ds-log', pending && 'ds-log--pending']}>
      <p class="ds-log__version">
        <span class="ds-log__mark">{mark}</span>{#if version.from !== null}<span class="ds-log__from"
            >{version.from}&ndash;</span
          >{/if}<span class="ds-log__to">{version.to}</span>
      </p>
      {#if date}<Label as="p">{date}</Label>{/if}
    </div>
  {/snippet}
  {#snippet media()}
    {#if pictures.length}
      <PictureRow media={pictures} {aspect} fit={Fit.HEIGHT} />
    {/if}
  {/snippet}
</StoryPage>

<style>
  .ds-log {
    display: grid;
    gap: var(--ds-space-1);
    font-variant-numeric: tabular-nums;
  }

  .ds-log__version {
    display: flex;
    align-items: baseline;
    line-height: 0.85;
  }

  .ds-log__mark {
    color: var(--ds-muted);
    font-size: var(--ds-size-large);
  }

  .ds-log__from {
    color: var(--ds-muted);
    font-size: var(--ds-size-small);
  }

  .ds-log__to {
    font-size: var(--ds-size-mega);
    font-weight: var(--ds-weight-strong);
    letter-spacing: var(--ds-display-track);
  }

  .ds-log--pending .ds-log__version {
    color: var(--ds-muted);
  }

  /* Above the entry on a phone: the number and the date on one line. */
  @media (max-width: 34rem) {
    .ds-log {
      display: flex;
      align-items: baseline;
      gap: var(--ds-space-3);
    }

    .ds-log__to {
      font-size: var(--ds-size-huge);
    }
  }
</style>
