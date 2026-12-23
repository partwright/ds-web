<script module>
  /** Three tweets: past that a note is a paragraph the reader came to the page to avoid. */
  export const NOTE_MAX = 420;

  // A word joiner: the Hint's line starts with it, so the link's last word stays on that line.
  const JOINER = '&#8288;';
</script>

<script>
  import Hint from '../Hint/Hint.svelte';

  /**
   * `note` is a take on what is behind the link: a Hint mark after the link shows it under the
   * site's name, so a phone reads it too and the link still follows. `tail` is the closing
   * punctuation kept on the mark's line; `label` names the mark, `{site}` filled in.
   * @type {{ href: string, note?: string, tail?: string, label?: string, children: import('svelte').Snippet }}
   */
  let { href, note, tail = '', label = 'A note on {site}', children } = $props();
  const site = $derived(note ? new URL(href).hostname.replace(/^www\./, '') : '');
</script>

<!-- One line: whitespace before the Hint would let its mark wrap onto a line alone. -->
<a class="ds-link" {href}>{@render children()}</a>{#if note}<Hint word={JOINER} {tail} label={label.replaceAll('{site}', site)}><span class="ds-link__site">{site}</span>{note}</Hint>{/if}

<style>
  /* Underlined, because in a monotone theme colour cannot mark a link, and a rule that works in
     one theme only is not a rule. */
  .ds-link {
    color: inherit;
    text-decoration: underline;
    text-decoration-thickness: var(--ds-hairline);
    text-underline-offset: 0.2em;
  }

  .ds-link:hover,
  .ds-link:focus-visible {
    background: var(--ds-accent);
    color: var(--ds-accent-ink);
    text-decoration: none;
  }

  /* One line: a long domain is still recognised by its start. */
  .ds-link__site {
    display: block;
    overflow: hidden;
    color: var(--ds-muted);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
