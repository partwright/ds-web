<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<div class="ds-rooms">{@render children()}</div>

<style>
  /* Every room in one grid cell, so the wall is as tall as the longest and nothing below it
     moves when a tab is picked; on a fixed page it scrolls inside the sheet. */
  .ds-rooms {
    display: grid;
    min-height: 0;
    overflow: auto;
  }

  /* A phone scrolls the page, so a room no longer reserves the tallest one's height. */
  @media (max-width: 720px) {
    .ds-rooms {
      display: block;
      overflow: visible;
    }
  }
</style>
