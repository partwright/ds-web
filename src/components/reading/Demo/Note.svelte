<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<p class="ds-demo__note">{@render children()}</p>
