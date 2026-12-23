<script>
  import Select from '../../core/Select/Select.svelte';

  /**
   * @type {{
   *   schemes: string[],
   *   labels?: Record<string, string>,
   *   label?: string,
   * }}
   */
  let { schemes, labels = {}, label = 'scheme' } = $props();
</script>

<!-- Hidden until src/client/scheme.js runs: without it the select would change nothing. The
     first scheme is what a reader who never chose gets; `auto` leaves it to the machine. -->
<label class="ds-scheme-switch" hidden>
  {label}
  <Select data-ds-scheme-switch>
    {#each schemes as scheme (scheme)}
      <option value={scheme}>{labels[scheme] ?? scheme}</option>
    {/each}
  </Select>
</label>

<style>
  /* A select rather than a button that cycles: with auto resolving to light, a cycle's step from
     auto to light changes nothing on screen and reads as a press that did not take. */
  .ds-scheme-switch {
    display: inline-flex;
    align-items: baseline;
    gap: var(--ds-space-3);
  }

  .ds-scheme-switch[hidden] {
    display: none;
  }
</style>
