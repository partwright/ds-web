<script>
  /**
   * `every` in seconds; zero draws the region once and leaves it.
   * @type {{ id: string, every?: number, children: import('svelte').Snippet }}
   */
  let { id, every = 0, children } = $props();
</script>

<div class="ds-refresh" data-ds-refresh={id} data-ds-every={every > 0 ? every : undefined}>
  {@render children()}
</div>

<style>
  /* src/client/refresh.js marks a region busy while it rereads, and one it could not reread: numbers that stopped moving must
     not pass for current ones. */
  .ds-refresh:global([data-ds-stale]) {
    opacity: 0.45;
  }

  /* While the page is reread, a block of the accent crosses the region's top edge: the numbers
     below are about to change, and nothing else moves. */
  .ds-refresh {
    position: relative;
  }

  .ds-refresh:global([aria-busy='true'])::before {
    content: '';
    position: absolute;
    z-index: 1;
    top: 0;
    left: 0;
    width: 30%;
    height: var(--ds-space-1);
    background: var(--ds-accent);
    animation: ds-refresh-cross 1.4s linear infinite;
  }

  @keyframes ds-refresh-cross {
    from {
      left: -30%;
    }

    to {
      left: 100%;
    }
  }

  /* Without motion the edge is dotted, the style's mark for a thing not settled. */
  @media (prefers-reduced-motion: reduce) {
    .ds-refresh:global([aria-busy='true'])::before {
      width: 100%;
      height: var(--ds-dot);
      animation: none;
      background: none;
      /* stylelint-disable-next-line function-disallowed-list -- CLAUDE.md: dots come from --ds-dot and --ds-dot-pitch, never border-style: dotted */
      background-image: radial-gradient(circle closest-side, var(--ds-accent) 98%, transparent);
      background-size: var(--ds-dot-pitch) var(--ds-dot);
      background-repeat: repeat-x;
    }
  }
</style>
