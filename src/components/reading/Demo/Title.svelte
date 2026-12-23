<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<p class="ds-demo__title">{@render children()}</p>
