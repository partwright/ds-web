<script module>
  /** The closed set of sample lengths every specimen with text shows. */
  export const LENGTHS = Object.freeze(/** @type {const} */ (['short', 'expected', 'long']));
</script>

<script>
  import Label from '../../core/Label/Label.svelte';

  /**
   * One specimen drawn once per length, each under its name. `stack` sets them one per row, for
   * a specimen as wide as the sheet.
   * @type {{ specimen: import('svelte').Snippet<['short' | 'expected' | 'long']>, stack?: boolean }}
   */
  let { specimen, stack = false } = $props();
</script>

<div class={['ds-lengths', stack && 'ds-lengths--stack']}>
  {#each LENGTHS as length (length)}
    <div class="ds-lengths__cell">
      <Label>{length}</Label>
      {@render specimen(length)}
    </div>
  {/each}
</div>

<style>
  /* Three cells side by side while each keeps a usable width; a phone gets them one per row. */
  .ds-lengths {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    align-items: start;
    gap: var(--ds-space-4) var(--ds-space-6);
  }

  .ds-lengths--stack {
    grid-template-columns: minmax(0, 1fr);
  }

  .ds-lengths__cell {
    display: grid;
    gap: var(--ds-space-1);
    min-width: 0;
  }

  .ds-lengths__cell > :global(*) {
    min-width: 0;
  }
</style>
