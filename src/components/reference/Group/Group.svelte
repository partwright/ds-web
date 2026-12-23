<script>
  /**
   * A tab's components that belong together, under one heading; `id` makes it a link target.
   * @type {{ id: string, title: string, note?: string, children: import('svelte').Snippet }}
   */
  let { id, title, note, children } = $props();
</script>

<section class="ds-group" {id}>
  <header class="ds-group__head">
    <h2 class="ds-group__title">{title}</h2>
    {#if note}<p class="ds-group__note">{note}</p>{/if}
  </header>
  <div class="ds-group__body">{@render children()}</div>
</section>

<style>
  /* A group outranks the sections inside it by size and a rule above, not by a box around. */
  .ds-group {
    display: grid;
    gap: var(--ds-space-6);
    min-width: 0;
  }

  /* Grid items size to their content unless told otherwise: a code well would set the width. */
  .ds-group > * {
    min-width: 0;
  }

  .ds-group__head {
    display: grid;
    gap: var(--ds-space-1);
    padding-block-start: var(--ds-space-2);
    border-top: var(--ds-hairline) solid var(--ds-text);
  }

  .ds-group__title {
    font-family: var(--ds-font-display);
    font-size: var(--ds-size-huge);
    font-weight: var(--ds-weight-strong);
    line-height: var(--ds-display-leading);
    letter-spacing: var(--ds-display-track);
  }

  .ds-group__note {
    max-width: var(--ds-measure);
    color: var(--ds-muted);
    font-size: var(--ds-size-small);
  }

  .ds-group__body {
    display: grid;
    gap: var(--ds-space-8);
  }

  .ds-group__body > :global(*) {
    min-width: 0;
  }

  /* A section's label, then its specimen, a step apart, as on the Specimens stack. */
  .ds-group__body > :global(* > * + *) {
    margin-block-start: var(--ds-space-3);
  }
</style>
