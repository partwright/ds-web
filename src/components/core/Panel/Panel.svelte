<script module>
  /** The closed set of fills; a panel without one sits on the page's ground. */
  export const FILLS = Object.freeze(['accent', 'surface']);
</script>

<script>
  /**
   * @type {{
   *   fill?: 'accent' | 'surface',
   *   href?: string,
   *   children: import('svelte').Snippet,
   * }}
   */
  let { fill, href, children } = $props();
</script>

<svelte:element
  this={href ? 'a' : 'div'}
  class={['ds-panel', fill && `ds-panel--${fill}`, href && 'ds-panel--action']}
  {href}
>
  {@render children()}
</svelte:element>

<style>
  /* An object on the sheet, not a run of prose: the I-beam says "select me" about a thing the
     reader means to point at. An action panel takes the hand back from its modifier. */
  .ds-panel {
    display: flex;
    min-width: 0;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--ds-space-6);
    min-height: 11rem;
    padding: var(--ds-space-3) var(--ds-space-3) var(--ds-space-4);
    background: var(--ds-bg);
    cursor: default;
    /* The seam is drawn top and left on every panel and clipped by the row, so each seam
       between two panels keeps one line in a column, a row or a wrapped row; a one-sided
       border strays when the row reflows. */
    /* stylelint-disable-next-line property-disallowed-list -- CLAUDE.md: draw a seam on two sides and clip it, never border one side */
    box-shadow:
      calc(-1 * var(--ds-hairline)) 0 0 var(--ds-line),
      0 calc(-1 * var(--ds-hairline)) 0 var(--ds-line);
  }

  /* Bottom-pinned, so two words and twenty in one row land on one baseline. */
  .ds-panel > :global(:last-child) {
    margin-block-start: auto;
  }

  /* A ground shift rather than a colour change: the only hover a monotone theme can make, and
     one that still works when the accent is spent on a neighbour. Before the fills, so its
     inherited ink does not wash out an accent panel's. */
  .ds-panel--action {
    cursor: pointer;
    text-decoration: none;
    color: inherit;
    transition: background 90ms linear;
  }

  .ds-panel--accent {
    background: var(--ds-accent);
    color: var(--ds-accent-ink);
  }

  .ds-panel--surface {
    background: var(--ds-surface);
  }

  .ds-panel--action:hover,
  .ds-panel--action:focus-visible {
    background: var(--ds-surface-hover);
  }

  .ds-panel--accent.ds-panel--action:hover,
  .ds-panel--accent.ds-panel--action:focus-visible {
    background: var(--ds-text);
    color: var(--ds-bg);
  }
</style>
