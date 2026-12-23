<script>
  /**
   * What one opener shows: the content stays inert in a template until the dialog clones it.
   * `doc` spaces a rendered Markdown file's blocks; `page` opens the dialog as a reading column
   * the height of the screen, for a page of prose rather than a file. `narrow` holds a dense
   * record to the width it reads at, the screen's height; `open` shows it as the page loads, a
   * record the address names.
   * @type {{ key: string, title?: string, doc?: boolean, page?: boolean, narrow?: boolean, open?: boolean, children: import('svelte').Snippet }}
   */
  let { key, title = key, doc = false, page = false, narrow = false, open = false, children } = $props();
</script>

<template data-ds-entry={key} data-ds-title={title} data-ds-page={page ? '' : undefined}
  data-ds-narrow={narrow ? '' : undefined} data-ds-open-now={open ? '' : undefined}
  >{#if doc}<div class="ds-dialog__doc">{@render children()}</div>{:else}{@render children()}{/if}</template
>
