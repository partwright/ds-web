<script>
  import Code from '../../core/Code/Code.svelte';

  /**
   * `lines` are already-highlighted inline HTML, one per line, as the highlighter splits them.
   * `target` marks a line at render; the dialog marks the one a code link names. `plain` drops
   * the numbers, for a file that is read rather than cited; `wrap` folds long lines.
   * @type {{ lines: string[], first?: number, target?: number, plain?: boolean, wrap?: boolean }}
   */
  let { lines, first = 1, target, plain = false, wrap = false } = $props();
</script>

<!-- Lines are highlighted at build time, never from input; a newline is a mustache because markup
     whitespace inside the tags would end up in the pre. -->
<!-- eslint-disable svelte/no-at-html-tags, svelte/no-useless-mustaches -->
<Code block {wrap}
  >{#if plain}{@html lines.join('\n')}{:else}{#each lines as line, i (i)}{#if i}{'\n'}{/if}<span
        class={['ds-source-view__line', first + i === target && 'is-target']}
        data-n={first + i}>{@html line}</span
      >{/each}{/if}</Code
>
<!-- eslint-enable svelte/no-at-html-tags, svelte/no-useless-mustaches -->

<style>
  /* Full width, so the marked line reads as a band, not a highlight behind its letters. The
     bar's room is kept on every line, so marking one moves nothing. */
  .ds-source-view__line {
    display: inline-block;
    min-width: 100%;
    border-inline-start: var(--ds-dot) solid transparent;
  }

  /* The gutter is generated content, so copying takes only the code. */
  .ds-source-view__line::before {
    display: inline-block;
    width: 4ch;
    margin-inline-end: var(--ds-space-2);
    color: var(--ds-muted);
    text-align: right;
    content: attr(data-n);
    user-select: none;
  }

  .ds-source-view__line:global(.is-target) {
    background: var(--ds-bg);
    border-inline-start-color: var(--ds-text);
  }

  /* A code link: dotted, because it relates the name to its definition rather than leaving. */
  :global(.ds-def) {
    color: inherit;
    cursor: pointer;
    text-decoration: underline dotted;
    text-underline-offset: 0.25em;
  }

  :global(.ds-def:hover),
  :global(.ds-def:focus-visible) {
    background: var(--ds-surface-hover);
    text-decoration-style: solid;
  }
</style>
