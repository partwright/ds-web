<script>
  /**
   * A native textarea; `value` is its text, everything else goes to the element.
   * @type {{ value?: string } & Omit<import('svelte/elements').HTMLTextareaAttributes, 'value'>}
   */
  let { value = '', ...rest } = $props();
</script>

<textarea class="ds-textarea" {...rest}>{value}</textarea>

<style>
  /* Input's rules on a block that grows downwards only: a sideways drag breaks the column. */
  .ds-textarea {
    display: block;
    width: 100%;
    min-width: 0;
    padding: var(--ds-space-1);
    background: transparent;
    border: var(--ds-hairline) solid var(--ds-line);
    border-radius: var(--ds-radius);
    font-size: var(--ds-size-small);
    resize: vertical;
  }

  /* Firefox would fade it further. */
  .ds-textarea::placeholder {
    color: var(--ds-muted);
    opacity: 1;
  }

  .ds-textarea:disabled {
    color: var(--ds-muted);
  }

  /* A value the caller refused: the border takes the danger ink; Field's message says why. */
  .ds-textarea[aria-invalid='true'] {
    border-color: var(--ds-danger);
  }
</style>
