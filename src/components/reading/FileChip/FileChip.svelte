<script>
  /**
   * Opens the dialog entry `entry` (the name by default). Focusable, so Tab reaches it like the
   * text around it; Enter opens it as a click does. `code: false` drops the code face, for a
   * tree preview's name or an excerpt link in prose.
   * @type {{ name: string, entry?: string, code?: boolean }}
   */
  let { name, entry = name, code = true } = $props();
</script>

<!-- An anchor, as a code link is, so both read as links in prose; dialog.js gives it the keys a
     button has. -->
<!-- svelte-ignore a11y_missing_attribute -->
<a class="ds-file-chip" role="button" tabindex="0" data-ds-open={entry}
  >{#if code}<code class="ds-file-chip__code">{name}</code>{:else}{name}{/if}</a
>

<style>
  .ds-file-chip {
    color: inherit;
    cursor: pointer;
    text-decoration: underline dotted;
    text-underline-offset: 0.25em;
  }

  .ds-file-chip:hover,
  .ds-file-chip:focus-visible {
    background: var(--ds-surface-hover);
    text-decoration-style: solid;
  }

  .ds-file-chip__code {
    font-family: var(--ds-font-mono);
    font-size: inherit;
  }
</style>
