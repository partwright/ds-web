<script>
  import Tag from '../../core/Tag/Tag.svelte';

  /**
   * A side road off the page: its summary in the flow, the text behind a button that opens the
   * dialog entry `entry`. `summary` is inline HTML the pipeline rendered.
   * @type {{ entry: string, summary: string, label?: string, more?: string }}
   */
  let { entry, summary, label = 'tl;dr', more = 'Tell me more' } = $props();
</script>

<!-- A reader in a hurry gets the two sentences and loses nothing; a curious one opens the rest. -->
<div class="ds-aside">
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- rendered by the Markdown pipeline at build time, never from input -->
  <p><strong class="ds-aside__label">{label}</strong>: {@html summary}</p>
  <Tag button data-ds-open={entry}>{more}</Tag>
</div>

<style>
  .ds-aside > :global(* + *) {
    margin-block-start: var(--ds-space-2);
  }

  .ds-aside__label {
    font-weight: var(--ds-weight-strong);
  }
</style>
