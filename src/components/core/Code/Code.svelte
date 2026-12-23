<script>
  import { escape, highlight } from '../../../highlight/highlight.js';

  /**
   * `tokens`: markup already highlighted - `highlight()`'s, or highlight.js or Prism output.
   * Otherwise `text`, highlighted when a `language` is named and escaped when not. `children`
   * replace both, for a caller drawing its own lines. A `block` keeps its lines and scrolls;
   * `wrap` folds them at the column instead, for text that is read rather than run.
   * @type {{
   *   text?: string,
   *   tokens?: string,
   *   language?: string,
   *   block?: boolean,
   *   wrap?: boolean,
   *   children?: import('svelte').Snippet,
   * }}
   */
  let { text = '', tokens, language, block = false, wrap = false, children } = $props();
  const markup = $derived(tokens ?? (language ? highlight(text, language) : escape(text)));
</script>

<!-- Inside a pre, whitespace between the tags would be part of the text. -->
<!-- eslint-disable svelte/no-at-html-tags -- escaped by highlight() or the caller's highlighter -->
{#if block}
  <pre class={['ds-code', wrap && 'ds-code--wrap']} data-language={language}><code
      >{#if children}{@render children()}{:else}{@html markup}{/if}</code
    ></pre>
{:else}
  <code class="ds-code" data-language={language}
    >{#if children}{@render children()}{:else}{@html markup}{/if}</code
  >
{/if}
<!-- eslint-enable svelte/no-at-html-tags -->

<style>
  /* A demo's readout is a code block its script makes at runtime, naming only ds-demo__ parts,
     so the block's face reaches it by that name. */
  .ds-code,
  :global(.ds-demo__readout) {
    background: var(--ds-raised);
    /* A path or an identifier is one unbreakable word with no scroll container inline: on a
       phone it left the page. It breaks only when it does not fit. */
    overflow-wrap: anywhere;
    border-radius: var(--ds-radius);
    padding: 0 var(--ds-space-1);
    font-family: var(--ds-font-mono);
    font-size: var(--ds-size-small);
  }

  /* The element decides the form, as highlight's block() writes it. */
  pre.ds-code,
  :global(pre.ds-demo__readout) {
    padding: var(--ds-space-2) var(--ds-space-3);
    overflow-x: auto;
    /* A line of code wrapped misreads as two. */
    white-space: pre;
  }

  /* A browser gives the inner element its own monospace, a serif one for Cyrillic, and smaller. */
  :global(pre.ds-code > code),
  :global(pre.ds-demo__readout > code) {
    font: inherit;
  }

  pre.ds-code--wrap,
  :global(pre.ds-demo__readout) {
    white-space: pre-wrap;
  }

  /* Six roles, not sixteen: a word the language owns, a thing named, literal text, a number,
     not code at all, punctuation. Weight and slant carry as much as colour, which is what lets
     the monotone theme highlight at all. The same six by highlight.js's and Prism's names, so a
     project running either needs no mapping; anything unlisted inherits and reads as code. */
  .ds-code :global(:is(.ds-hl--keyword, .hljs-keyword, .hljs-built_in, .hljs-literal, .hljs-type, .token.keyword, .token.boolean, .token.important, .token.atrule)) {
    color: var(--ds-syntax-keyword);
    font-weight: var(--ds-keyword-weight);
  }

  .ds-code :global(:is(.ds-hl--name, .hljs-title, .hljs-function, .hljs-attr, .hljs-selector-tag, .token.function, .token.class-name, .token.tag, .token.selector, .token.attr-name)) {
    color: var(--ds-syntax-name);
  }

  .ds-code :global(:is(.ds-hl--string, .hljs-string, .hljs-regexp, .token.string, .token.regex, .token.attr-value, .token.char)) {
    color: var(--ds-syntax-string);
    font-style: var(--ds-string-style);
  }

  .ds-code :global(:is(.ds-hl--number, .hljs-number, .hljs-symbol, .token.number, .token.constant, .token.symbol)) {
    color: var(--ds-syntax-number);
  }

  .ds-code :global(:is(.ds-hl--comment, .hljs-comment, .hljs-quote, .token.comment, .token.prolog, .token.doctype, .token.cdata)) {
    color: var(--ds-syntax-comment);
    font-style: var(--ds-comment-style);
  }

  .ds-code :global(:is(.ds-hl--punct, .hljs-punctuation, .hljs-operator, .token.punctuation, .token.operator)) {
    color: var(--ds-syntax-punct);
  }
</style>
