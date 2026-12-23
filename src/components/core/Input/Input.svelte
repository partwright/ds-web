<script>
  /**
   * A native input; everything (`name`, `type`, `value`, `min`, ...) goes to the element.
   * @type {import('svelte/elements').HTMLInputAttributes}
   */
  let { ...rest } = $props();
</script>

<input class="ds-input" {...rest} />

<style>
  /* A value on a hairline, in the text's own size: a control is read far more often than it is
     set, so it must not outweigh the row it sits in. */
  .ds-input {
    width: 100%;
    min-width: 0;
    padding: 0 var(--ds-space-1);
    background: transparent;
    border: var(--ds-hairline) solid var(--ds-line);
    border-radius: var(--ds-radius);
    font-size: var(--ds-size-small);
  }

  /* Firefox would fade it further. */
  .ds-input::placeholder {
    color: var(--ds-muted);
    opacity: 1;
  }

  .ds-input:disabled {
    color: var(--ds-muted);
  }

  /* A value the caller refused: the border takes the danger ink; Field's message says why. */
  .ds-input[aria-invalid='true'] {
    border-color: var(--ds-danger);
  }
</style>
