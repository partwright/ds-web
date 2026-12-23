<script module>
  /** The closed set of state changes reference/play.js knows how to run. */
  export const PLAYS = Object.freeze(['check', 'select', 'fold', 'tabs', 'stale', 'busy', 'progress']);
</script>

<script>
  import Tag from '../../core/Tag/Tag.svelte';

  /**
   * A specimen with a button that runs its state change, so the motion is seen and not only the
   * end states. reference/play.js does the running, keyed on `data-ds-play`.
   * @type {{
   *   play: 'check' | 'select' | 'fold' | 'tabs' | 'stale' | 'busy' | 'progress',
   *   label?: string,
   *   children: import('svelte').Snippet,
   * }}
   */
  let { play, label = 'play', children } = $props();
</script>

<div class="ds-play" data-ds-play={play}>
  <div class="ds-play__stage">{@render children()}</div>
  <p class="ds-play__bar"><Tag button aria-pressed="false" data-ds-play-run>{label}</Tag></p>
</div>

<style>
  /* The specimen first, its button under it on the label column's edge. */
  .ds-play {
    display: grid;
    gap: var(--ds-space-2);
    min-width: 0;
  }

  .ds-play__stage {
    min-width: 0;
  }

  .ds-play__bar {
    display: flex;
    gap: var(--ds-space-1);
  }
</style>
