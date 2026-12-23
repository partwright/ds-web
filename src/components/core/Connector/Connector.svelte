<script>
  /** @type {{ from: import('svelte').Snippet, to: import('svelte').Snippet }} */
  let { from, to } = $props();
</script>

<p class="ds-connector">
  <span>{@render from()}</span>
  <i class="ds-connector__line"></i>
  <span>{@render to()}</span>
</p>

<style>
  /* A leader: two things on one line, joined rather than divided. The line is its own element
     because a diagram's connector is a thing, not a decoration on its neighbour. */
  .ds-connector {
    display: flex;
    align-items: baseline;
    gap: var(--ds-space-2);
  }

  .ds-connector__line {
    flex: 1;
    height: var(--ds-dot);
    /* stylelint-disable-next-line function-disallowed-list -- CLAUDE.md: dots come from --ds-dot and --ds-dot-pitch, never border-style: dotted */
    background-image: radial-gradient(circle closest-side, var(--ds-line) 98%, transparent);
    background-size: var(--ds-dot-pitch) var(--ds-dot);
    background-repeat: repeat-x;
    transform: translateY(-0.3em);
  }
</style>
