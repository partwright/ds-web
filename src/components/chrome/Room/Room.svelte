<script>
  /**
   * One tab's gallery on the index: a blurb over its wall labels. `id` is the tab's, so
   * `src/client/tabs.js` shows it; `hidden` is the server's guess before the script runs.
   * @type {{ id: string, blurb?: string, hidden?: boolean, children: import('svelte').Snippet }}
   */
  let { id, blurb = '', hidden = false, children } = $props();
</script>

<div class="ds-room" {id} role="tabpanel" {hidden}>
  {#if blurb}<p class="ds-room__blurb">{blurb}</p>{/if}
  {@render children()}
</div>

<style>
  /* A hidden room keeps its cell and loses its visibility, which takes it out of the
     accessibility tree too; the cell stays as tall as the tallest room. */
  .ds-room {
    grid-area: 1 / 1;
    padding: calc(var(--ds-gutter) + var(--ds-space-1)) var(--ds-gutter) var(--ds-space-6);
  }

  .ds-room[hidden] {
    display: block;
    visibility: hidden;
  }

  /* The room's one line, said the way a gallery's wall text is: larger, and in italic. */
  .ds-room__blurb {
    margin: 0 0 var(--ds-space-4);
    font-size: var(--ds-size-medium);
    font-style: italic;
    line-height: var(--ds-display-leading);
  }

  /* Wrapped, the blurb takes reading leading, or descenders hit the next caps. */
  @media (max-width: 860px) {
    .ds-room__blurb {
      line-height: var(--ds-leading);
    }
  }

  @media (max-width: 720px) {
    .ds-room[hidden] {
      display: none;
    }
  }
</style>
