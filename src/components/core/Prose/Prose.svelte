<script>
  /** @type {{ children: import('svelte').Snippet }} */
  let { children } = $props();
</script>

<div class="ds-prose">{@render children()}</div>

<style>
  /* The reading column: to the measure and no further, since a line the width of a monitor is
     not a line anybody finishes. Its content is a caller's or Markdown's, hence the globals. */
  /* A bare URL is one word wider than a phone. */
  .ds-prose {
    max-width: var(--ds-measure);
    overflow-wrap: break-word;
  }

  .ds-prose > :global(* + *) {
    margin-block-start: var(--ds-space-3);
  }

  .ds-prose :global(strong) {
    font-weight: var(--ds-weight-strong);
  }

  /* Markdown links carry no class, and the browser's blue is not a token. */
  .ds-prose :global(a:not([class])) {
    color: inherit;
    text-decoration-thickness: var(--ds-hairline);
    text-underline-offset: 0.2em;
  }

  /* A heading told apart by case and tracking, not colour. */
  .ds-prose :global(h3) {
    margin: var(--ds-space-4) 0 var(--ds-space-1);
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    text-transform: uppercase;
  }

  .ds-prose :global(:is(ul, ol)) {
    padding-left: var(--ds-space-4);
  }

  .ds-prose :global(li) {
    margin: var(--ds-space-1) 0;
  }

  .ds-prose :global(blockquote) {
    padding-left: var(--ds-space-3);
    border-left: calc(2 * var(--ds-hairline)) solid var(--ds-accent);
    color: var(--ds-muted);
  }

  /* Full width rather than display: block, which shrink-wraps a table. */
  .ds-prose :global(table) {
    border-collapse: collapse;
    width: 100%;
    font-size: var(--ds-size-small);
  }

  .ds-prose :global(:is(th, td)) {
    border-bottom: var(--ds-hairline) solid var(--ds-line);
    padding: var(--ds-space-1) var(--ds-space-2);
    text-align: left;
    vertical-align: baseline;
  }

  /* Label columns stay on one line; the last column wraps. */
  .ds-prose :global(:is(th, td):not(:last-child)) {
    width: 1%;
    white-space: nowrap;
  }

  /* An aside folded under a quiet summary, as on GitHub: there for the reader who asks. */
  .ds-prose :global(summary) {
    color: var(--ds-muted);
    cursor: pointer;
  }

  .ds-prose :global(summary:hover) {
    color: var(--ds-text);
  }

  .ds-prose :global(details > * + *) {
    margin-block-start: var(--ds-space-3);
  }

  .ds-prose :global(th) {
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    text-transform: uppercase;
    color: var(--ds-muted);
  }
</style>
