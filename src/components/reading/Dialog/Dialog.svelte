<script>
  import Tag from '../../core/Tag/Tag.svelte';

  /**
   * The one dialog a page shares: every FileChip and code link opens an entry into it. Entries
   * are DialogEntry children, kept as inert templates until opened. `close` names the cross.
   * @type {{ close?: string, children?: import('svelte').Snippet }}
   */
  let { close = 'Close', children } = $props();
</script>

<dialog class="ds-dialog" data-ds-dialog aria-labelledby="ds-dialog-title">
  <div class="ds-dialog__bar">
    <span class="ds-dialog__title" id="ds-dialog-title" data-ds-dialog-title></span>
    <Tag button aria-label={close}>×</Tag>
  </div>
  <div class="ds-dialog__body" data-ds-dialog-body></div>
</dialog>
{@render children?.()}

<style>
  .ds-dialog {
    width: min(calc(64 * var(--ds-size-base)), calc(100vw - 2 * var(--ds-gutter)));
    max-height: 85vh;
    padding: 0;
    border: var(--ds-hairline) solid var(--ds-line);
    background: var(--ds-bg);
    color: var(--ds-text);
  }

  /* A page entry is read: a column of the section's measure plus its padding, the height of the
     screen, the bar held while the body scrolls. Centred, so its edges miss the page's column. */
  .ds-dialog:global([data-ds-page]) {
    --dialog-measure: 100ch;
    width: fit-content;
    max-width: calc(100vw - 2 * var(--ds-gutter));
    height: calc(100dvh - 2 * var(--ds-gutter));
    max-height: none;
  }

  /* A narrow entry is a dense record: fifty sizes wide, the screen's height, the body scrolling. */
  .ds-dialog:global([data-ds-narrow]) {
    width: min(calc(50 * var(--ds-size-base)), calc(100vw - 2 * var(--ds-gutter)));
    height: calc(100dvh - 2 * var(--ds-gutter));
    max-height: none;
  }

  .ds-dialog:global([data-ds-page]:has(.ds-section--theme)) {
    --dialog-measure: var(--ds-measure);
  }

  /* The body carries the width, in the section's face and adjustment, so its ch is the prose's. */
  .ds-dialog:global([data-ds-page]) .ds-dialog__body {
    box-sizing: content-box;
    width: var(--dialog-measure);
    max-width: calc(100% - 2 * var(--ds-gutter));
    padding: var(--ds-space-4) var(--ds-gutter);
    font-family: var(--ds-font-sans);
    font-size-adjust: ex-height from-font;
    line-height: var(--ds-leading);
  }

  .ds-dialog[open] {
    display: flex;
    flex-direction: column;
  }

  /* The page behind holds still: a wheel over the backdrop, or past the body's end, moved it. */
  :global(:root:has(.ds-dialog[open])) {
    overflow: hidden;
  }

  .ds-dialog::backdrop {
    background: var(--ds-band);
    opacity: 0.6;
  }

  .ds-dialog__bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--ds-space-2);
    padding: var(--ds-space-1) var(--ds-space-3);
    border-bottom: var(--ds-hairline) solid var(--ds-line);
    font-family: var(--ds-font-mono);
    font-size: var(--ds-size-small);
  }

  .ds-dialog__title {
    overflow-wrap: anywhere;
  }

  .ds-dialog__body {
    flex: 1;
    overflow: auto;
    overscroll-behavior: contain;
    padding: var(--ds-space-2) var(--ds-space-3);
  }

  /* Opened entries are clones of templates another component drew, so they are reached by name. */
  .ds-dialog__body :global(.ds-dialog__doc) > :global(*) + :global(*) {
    margin-block-start: var(--ds-space-2);
  }
</style>
