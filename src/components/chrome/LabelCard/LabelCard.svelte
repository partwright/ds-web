<script module>
  /**
   * A label's text as runs, `*between asterisks*` emphasised; an unpaired asterisk stays literal.
   * @param {string} text
   * @returns {{ text: string, em: boolean }[]}
   */
  export function emphasis(text) {
    return text
      .split(/\*([^*]+)\*/)
      .map((run, i) => ({ text: run, em: i % 2 === 1 }))
      .filter((run) => run.text);
  }
</script>

<script>
  import Tag from '../../core/Tag/Tag.svelte';

  /**
   * @type {{
   *   name: string,
   *   medium: string,
   *   what?: string,
   *   href?: string,
   *   archived?: boolean,
   *   archivedLabel?: string,
   * }}
   */
  let { name, medium, what, href, archived = false, archivedLabel = 'archived' } = $props();
</script>

<!-- A gallery label in its fixed order: what the work is called, what it is made of, a line
     about what it is. -->
<li class="ds-label-card">
  <h2 class="ds-label-card__name">
    {#if href}<a class="ds-label-card__link" {href}>{name}</a>{:else}{name}{/if}{#if archived}<Tag
        >{archivedLabel}</Tag
      >{/if}
  </h2>
  <p class="ds-label-card__medium">{medium}</p>
  {#if what}
    <p class="ds-label-card__what">
      {#each emphasis(what) as run, i (i)}{#if run.em}<em>{run.text}</em>{:else}{run.text}{/if}{/each}
    </p>
  {/if}
</li>

<style>
  /* Top-aligned in its fixed row, so the slack falls under the label, not inside it. */
  .ds-label-card {
    position: relative;
    isolation: isolate;
    display: grid;
    align-content: start;
    gap: var(--ds-space-1);
    min-width: 0;
    padding: var(--ds-space-2) 0 var(--ds-space-3);
    cursor: default;
  }

  /* Tint behind the label: wider than the text but inside the gutter, or the gallery scrolls;
     below the row's hairline, so the rule stays drawn. */
  .ds-label-card::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: var(--ds-hairline) calc(min(var(--ds-gutter-col) / 2, var(--ds-gutter)) * -1) 0;
    background: var(--ds-surface-hover);
    opacity: 0;
  }

  .ds-label-card:hover::before,
  .ds-label-card:has(:focus-visible)::before {
    opacity: 1;
  }

  .ds-label-card__name {
    display: flex;
    align-items: baseline;
    gap: var(--ds-space-2);
    font-size: var(--ds-size-base);
    font-weight: var(--ds-weight-label);
  }

  .ds-label-card__link {
    color: inherit;
    text-decoration-thickness: var(--ds-hairline);
    text-underline-offset: 0.2em;
  }

  /* A label with a page behind it is one target, not a name to aim at. */
  .ds-label-card__link::after {
    content: '';
    position: absolute;
    inset: 0;
  }

  .ds-label-card__medium {
    color: var(--ds-muted);
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    text-transform: uppercase;
  }

  .ds-label-card__what {
    max-width: 34ch;
    color: var(--ds-muted);
    font-size: var(--ds-size-small);
  }
</style>
