<script>
  import Tag from '../../core/Tag/Tag.svelte';

  /** @type {{ chips: Array<{ label: string, pressed?: boolean }> }} */
  let { chips } = $props();
</script>

<div class="ds-demo__chips">
  {#each chips as chip (chip.label)}
    <Tag button aria-pressed={chip.pressed ? 'true' : 'false'}>{chip.label}</Tag>
  {/each}
</div>
