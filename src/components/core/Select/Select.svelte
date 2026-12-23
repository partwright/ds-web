<script>
  /**
   * Options are the children; everything else (`id`, `name`, ...) goes to the element.
   * @type {{ children: import('svelte').Snippet } & import('svelte/elements').HTMLSelectAttributes}
   */
  let { children, ...rest } = $props();
</script>

<select class="ds-select" {...rest}>{@render children()}</select>

<style>
  /* The minimum that makes a native control belong: the system's face and hairline, and colours
     inherited from what it sits on, which is how it survives the inverted band. */
  .ds-select {
    background: transparent;
    color: inherit;
    border: var(--ds-hairline) solid currentColor;
    border-radius: var(--ds-radius);
    padding: 0 var(--ds-space-1);
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    text-transform: uppercase;
  }

  /* A choice the caller refused: the border takes the danger ink; Field's message says why. */
  .ds-select[aria-invalid='true'] {
    border-color: var(--ds-danger);
  }

  .ds-select :global(option) {
    background: var(--ds-bg);
    color: var(--ds-text);
    text-transform: none;
  }

  /* Where the browser lets a page draw the open list, it becomes the system's dropdown: a
     floating object, so radius, one hairline, the page's ground and the link's accent. It stays
     a select, so the keyboard, the form value and a phone's picker still work; without
     base-select the native list above stays. */
  @supports (appearance: base-select) {
    .ds-select,
    .ds-select::picker(select) {
      appearance: base-select;
    }

    /* base-select brings a 24px touch-target floor that grows the label rows it sits in. */
    .ds-select {
      gap: var(--ds-space-1);
      min-block-size: 0;
    }

    .ds-select::picker(select) {
      margin-block-start: var(--ds-space-1);
      padding: 0;
      background: var(--ds-bg);
      color: var(--ds-text);
      border: var(--ds-hairline) solid var(--ds-line);
      border-radius: var(--ds-radius);
    }

    .ds-select :global(option) {
      gap: var(--ds-space-1);
      padding: var(--ds-space-1) var(--ds-space-2);
      text-transform: uppercase;
    }

    .ds-select :global(option:hover),
    .ds-select :global(option:focus-visible) {
      background: var(--ds-accent);
      color: var(--ds-accent-ink);
      outline: none;
    }
  }
</style>
