<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<div class="ds-board">{@render children()}</div>

<style>
  /* Panels' cut for readouts: columns as narrow as a label and a value allow, so four subsystems
     share one row of a laptop screen. */
  .ds-board {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    border-block: var(--ds-hairline) solid var(--ds-line);
    overflow: hidden;
  }
</style>
