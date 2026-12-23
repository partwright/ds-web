<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<div class="ds-card">{@render children()}</div>

<style>
  /* Any block a page lays out as one object: the arrow over its text, since the I-beam says
     "select me" about a thing the reader means to point at. Its links keep the hand from the
     reset, whose element selector outranks a class. */
  .ds-card {
    cursor: default;
  }
</style>
