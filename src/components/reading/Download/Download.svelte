<script>
  import Code from '../../core/Code/Code.svelte';
  import Tag from '../../core/Tag/Tag.svelte';

  /**
   * A text shown in full with a link saving it as a file: a one-file page has no server to fetch
   * it from, so the link is the file itself. Rendered on the server, where Buffer exists.
   * @type {{ name: string, text: string, label: string }}
   */
  let { name, text, label } = $props();
  const href = $derived(`data:text/plain;charset=utf-8;base64,${Buffer.from(text).toString('base64')}`);
</script>

<div class="ds-download">
  <p><Tag {href} download={name}>{label}</Tag></p>
  <div class="ds-download__text"><Code block wrap text={text.replace(/\n$/, '')} /></div>
</div>

<style>
  .ds-download > * + * {
    margin-block-start: var(--ds-space-2);
  }

  /* A whole file is long; it scrolls in place instead of pushing the page away. */
  .ds-download__text {
    max-height: calc(32 * var(--ds-size-base));
    overflow-y: auto;
  }
</style>
