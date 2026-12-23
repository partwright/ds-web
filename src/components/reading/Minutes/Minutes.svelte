<script>
  import Label from '../../core/Label/Label.svelte';

  /** @type {{ minutes: number, words?: string }} */
  let { minutes, words = '{n} min read' } = $props();
</script>

<Label as="p">{words.replaceAll('{n}', String(minutes))}</Label>
