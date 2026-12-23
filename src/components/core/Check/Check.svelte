<script>
  /**
   * A native checkbox; everything (`name`, `checked`, ...) goes to the element.
   * @type {Omit<import('svelte/elements').HTMLInputAttributes, 'type'>}
   */
  let { ...rest } = $props();
</script>

<input class="ds-check" type="checkbox" {...rest} />

<style>
  /* The browser's box in the accent, sized by the text beside it. */
  .ds-check {
    width: 1em;
    height: 1em;
    margin: 0;
    accent-color: var(--ds-accent);
    cursor: pointer;
  }
</style>
