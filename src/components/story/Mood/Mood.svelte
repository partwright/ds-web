<script module>
  /** The two sides a mood is written for; a scheme of either side shows it. */
  export const MOOD_SIDES = Object.freeze(['light', 'dark']);
</script>

<script>
  /**
   * One of a story's two moods: the same story told for a light page and a dark one. Shown only
   * while a scheme of its side is in effect, whatever that scheme is called, so the reader sees
   * one story and a switch swaps it.
   * @type {{ scheme: 'light' | 'dark', as?: string, children: import('svelte').Snippet }}
   */
  let { scheme, as = 'div', children } = $props();
</script>

<svelte:element this={as} class="ds-mood" data-scheme={scheme}
  >{@render children()}</svelte:element
>

<style>
  /* The build writes contents or none into each scheme's block by its ground. */
  .ds-mood[data-scheme='light'] {
    display: var(--ds-light-only);
  }

  .ds-mood[data-scheme='dark'] {
    display: var(--ds-dark-only);
  }
</style>
