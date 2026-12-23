<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<div class="ds-provisional">{@render children()}</div>

<style>
  /* Pending, inferred, draft, proposed: one dotted frame around the whole thing, never one per
     row. The frame is an overlay inset by a step, so it never lands on a rule the container
     already draws. A grid, so a wrapped panel still stretches to its row's height. */
  .ds-provisional {
    position: relative;
    display: grid;
    min-width: 0;
  }

  .ds-provisional::after {
    content: '';
    position: absolute;
    inset: var(--ds-space-1);
    pointer-events: none;
    /* stylelint-disable-next-line function-disallowed-list -- CLAUDE.md: dots come from --ds-dot and --ds-dot-pitch, never border-style: dotted */
    background-image: radial-gradient(circle closest-side, var(--ds-line) 98%, transparent), radial-gradient(circle closest-side, var(--ds-line) 98%, transparent), radial-gradient(circle closest-side, var(--ds-line) 98%, transparent), radial-gradient(circle closest-side, var(--ds-line) 98%, transparent);
    background-size:
      var(--ds-dot-pitch) var(--ds-dot),
      var(--ds-dot-pitch) var(--ds-dot),
      var(--ds-dot) var(--ds-dot-pitch),
      var(--ds-dot) var(--ds-dot-pitch);
    background-repeat: repeat-x, repeat-x, repeat-y, repeat-y;
    background-position:
      left top,
      left bottom,
      left top,
      right top;
  }
</style>
