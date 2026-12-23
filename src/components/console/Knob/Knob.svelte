<script module>
  /** The closed set of controls a knob is drawn with. */
  export const KINDS = Object.freeze(['text', 'number', 'area', 'switch', 'choice']);
</script>

<script>
  import Check from '../../core/Check/Check.svelte';
  import Input from '../../core/Input/Input.svelte';
  import Select from '../../core/Select/Select.svelte';
  import Textarea from '../../core/Textarea/Textarea.svelte';

  /** @type {import('../../../types.js').ConsoleKnob} */
  let { name, label, kind, value, placeholder, hint, min, max, step, rows = 6, options = [], disabled = false, error } = $props();
  const invalid = $derived(error ? 'true' : undefined);
</script>

<label class={['ds-knob', `ds-knob--${kind}`, error && 'ds-knob--error']}>
  <span class="ds-knob__label">{label}</span>
  {#if kind === 'switch'}
    <Check {name} checked={Boolean(value)} {disabled} aria-invalid={invalid} />
  {:else if kind === 'choice'}
    <Select {name} {disabled} aria-invalid={invalid}>
      {#each options as [option, text] (option)}
        <option value={option} selected={option === value}>{text}</option>
      {/each}
    </Select>
  {:else if kind === 'area'}
    <Textarea {name} value={String(value ?? '')} {placeholder} {rows} {disabled} aria-invalid={invalid} />
  {:else if kind === 'number'}
    <Input type="number" {name} value={value ?? ''} {min} {max} {step} {disabled} aria-invalid={invalid} />
  {:else}
    <Input type="text" {name} value={value ?? ''} {placeholder} {disabled} aria-invalid={invalid} autocomplete="off" />
  {/if}
  {#if error}<span class="ds-knob__error">{error}</span>{/if}
  {#if hint}<span class="ds-knob__hint">{hint}</span>{/if}
</label>

<style>
  /* A setting as one row: its name, the control at the row's end, what it does underneath. */
  /* The name keeps at least 40% of the row: a choice with a long option would otherwise take
     it all and set the name one letter per line. */
  .ds-knob {
    display: grid;
    grid-template-columns: minmax(40%, 1fr) minmax(0, auto);
    align-items: baseline;
    gap: 0 var(--ds-space-2);
    padding-block: var(--ds-space-1);
    border-top: var(--ds-hairline) solid var(--ds-line-soft);
  }

  .ds-knob__label {
    min-width: 0;
    font-size: var(--ds-size-small);
    overflow-wrap: anywhere;
  }

  /* A refused value: the name and the message in the danger ink, the message in words. */
  .ds-knob--error .ds-knob__label,
  .ds-knob__error {
    color: var(--ds-danger);
  }

  .ds-knob__error {
    grid-column: 1 / -1;
    font-size: var(--ds-size-micro);
    line-height: 1.35;
    overflow-wrap: anywhere;
  }

  .ds-knob__hint {
    grid-column: 1 / -1;
    overflow-wrap: anywhere;
    color: var(--ds-muted);
    font-size: var(--ds-size-micro);
    line-height: 1.35;
  }

  /* A number is a few digits: a field as wide as the column would say otherwise. */
  .ds-knob--number :global(.ds-input) {
    width: 10ch;
    text-align: right;
  }

  .ds-knob--choice :global(.ds-select) {
    max-width: 100%;
  }

  /* A box and a bordered select have no baseline worth sharing with the name. */
  .ds-knob--switch,
  .ds-knob--choice {
    align-items: center;
  }

  /* Text needs the row's width, so it goes under its name. */
  .ds-knob--text,
  .ds-knob--area {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ds-space-1);
  }
</style>
