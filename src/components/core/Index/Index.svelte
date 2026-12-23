<script>
  import Label from '../Label/Label.svelte';

  /** @type {{ label: string, children: import('svelte').Snippet }} */
  let { label, children } = $props();
</script>

<div class="ds-index">
  <Label>{label}</Label>
  <div>{@render children()}</div>
</div>

<style>
  /* Label column beside content column. The label column is fixed so every row in a long list
     agrees on where the content starts. */
  .ds-index {
    display: grid;
    grid-template-columns: minmax(6rem, 10rem) 1fr;
    gap: var(--ds-space-2) var(--ds-space-4);
    align-items: baseline;
    padding-block: var(--ds-space-3);
    border-top: var(--ds-hairline) solid var(--ds-line-soft);
  }

  /* A grid item's minimum is its min-content width: one long line in a code well stretched the
     track and scrolled the whole page sideways on a phone. */
  .ds-index > :global(*) {
    min-width: 0;
  }

  /* The label column costs more than it buys below this width; Spec stacks at the same one. */
  @media (max-width: 34rem) {
    .ds-index {
      grid-template-columns: 1fr;
    }
  }
</style>
