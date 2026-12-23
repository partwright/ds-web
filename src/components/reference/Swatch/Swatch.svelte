<script>
  import Label from '../../core/Label/Label.svelte';

  /** @type {{ role: string }} */
  let { role } = $props();
</script>

<li class="ds-swatch">
  <span class="ds-swatch__chip" style:background="var(--ds-{role})"></span>
  <Label>{role}</Label>
</li>

<style>
  .ds-swatch {
    display: flex;
    min-width: 0;
    align-items: center;
    gap: var(--ds-space-2);
  }

  .ds-swatch__chip {
    width: var(--ds-space-8);
    height: var(--ds-space-6);
    border: var(--ds-hairline) solid var(--ds-line);
    border-radius: var(--ds-radius);
  }
</style>
