<script>
  /**
   * `error` says what is wrong with the value, under the control in the danger ink; the caller
   * marks the control itself `aria-invalid`, which draws its border in the same ink.
   * @type {{ label: string, error?: string, children: import('svelte').Snippet }}
   */
  let { label, error, children } = $props();
</script>

<label class={['ds-field', error && 'ds-field--error']}
  ><span class="ds-field__label">{label}</span>{@render children()}{#if error}<span class="ds-field__error"
      >{error}</span
    >{/if}</label
>

<style>
  /* A control and the word naming it as one label. The word is tertiary: the control's value is
     what a reader came to see. */
  .ds-field {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-space-1);
    max-width: 100%;
  }

  .ds-field__label {
    min-width: 0;
    color: var(--ds-muted);
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    text-transform: uppercase;
    overflow-wrap: anywhere;
  }

  /* An error names itself in the label's ink as well as the message's: colour is never the only
     signal, so the message is words, on a line of its own. */
  .ds-field--error .ds-field__label {
    color: var(--ds-danger);
  }

  .ds-field__error {
    flex-basis: 100%;
    min-width: 0;
    color: var(--ds-danger);
    font-size: var(--ds-size-micro);
    line-height: 1.35;
    overflow-wrap: anywhere;
  }
</style>
