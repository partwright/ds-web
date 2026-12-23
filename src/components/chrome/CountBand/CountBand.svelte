<script>
  import Label from '../../core/Label/Label.svelte';

  /** @typedef {string | import('svelte').Snippet} Slot */
  /** @type {{ start?: Slot, end?: Slot, place?: boolean }} */
  let { start, end, place = false } = $props();
</script>

<div class="ds-count-band">
  <Label>{#if typeof start === 'function'}{@render start()}{:else}{start}{/if}</Label>
  <Label
    >{#if place}<span data-ds-tabs-place></span>{:else if typeof end === 'function'}{@render end()}{:else}{end}{/if}</Label
  >
</div>

<style>
  /* Captions the tab strip under it: how many over the sections, where you are over the ones
     you can pick. Count and strip are one block, so a rule above and none between. `place`
     leaves the right end to the tabs script, which writes the open tab's numeral and name. */
  .ds-count-band {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--ds-space-1) var(--ds-space-6);
    padding: var(--ds-space-2) var(--ds-gutter);
    border-top: var(--ds-hairline) solid var(--ds-line);
  }
</style>
