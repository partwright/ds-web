<script module>
  /** The closed set of tones; a tag without one is a neutral state. */
  export const TONES = Object.freeze(['ok', 'busy', 'warn', 'danger']);
</script>

<script>
  /**
   * `primary` is a button's alone: the screen's main action, one on a screen or none. `danger` on
   * a button destroys something. Everything else (`download`, `aria-pressed`, `data-*`, ...) goes to
   * the element.
   * @type {{
   *   tone?: 'ok' | 'busy' | 'warn' | 'danger' | 'primary',
   *   href?: string,
   *   button?: boolean,
   *   submit?: boolean,
   *   formaction?: string,
   *   download?: string,
   *   children: import('svelte').Snippet,
   * } & Omit<import('svelte/elements').HTMLAttributes<HTMLElement>, 'children'>}
   */
  let { tone, href, button = false, submit = false, children, ...rest } = $props();
  // The markup knows whether the tag acts: a link or a button wears a border and inverts, a plain
  // status wears neither, selected by element rather than by a modifier a caller could get wrong.
  const element = $derived(href ? 'a' : button || submit ? 'button' : 'span');
</script>

<svelte:element
  this={element}
  {...rest}
  class={['ds-tag', tone && `ds-tag--${tone}`]}
  {href}
  type={submit ? 'submit' : button ? 'button' : undefined}
>
  {@render children()}
</svelte:element>

<style>
  /* Global, the one unscoped rule set: a demo script makes its chips at runtime and may name
     only ds-demo__ parts, so a chip is styled by where it sits as well as by the class. */
  :global {
    /* The role is a local property because the fill and the ink change together. */
    .ds-tag,
    .ds-demo__chips > button {
      --tag-ink: var(--ds-muted);
      display: inline-block;
      border-radius: var(--ds-radius);
      font-size: var(--ds-label-size);
      font-weight: var(--ds-weight-label);
      color: var(--tag-ink);
      max-width: 100%;
      overflow-wrap: break-word;
    }

    /* Before the tones, so a chosen one keeps its own ink. */
    .ds-tag:where([aria-pressed="true"], [aria-current="page"]),
    .ds-demo__chips > button[aria-pressed="true"] {
      --tag-ink: var(--ds-text);
    }

    .ds-tag--ok {
      --tag-ink: var(--ds-ok);
    }

    .ds-tag--busy {
      --tag-ink: var(--ds-text);
    }

    .ds-tag--warn {
      --tag-ink: var(--ds-warn);
    }

    .ds-tag--danger {
      --tag-ink: var(--ds-danger);
    }

    /* A status is a square and its word, no border: a box means "press me". The padding stands
       whether or not a block fills it, so a change of state moves neither. `:where` keeps these
       at one class, where a caller's override still wins. */
    .ds-tag:where(:not(a, button)) {
      --tag-square: 0.78em;
      position: relative;
      padding: var(--ds-hairline) var(--ds-space-1);
      padding-inline-start: calc(2 * var(--ds-space-1) + var(--tag-square));
      letter-spacing: normal;
      text-transform: none;
    }

    /* Out of the flow, so a word that wraps hangs clear of it. The fill is the state without its
       colour: the more it needs someone, the more ink. */
    .ds-tag:where(:not(a, button))::before {
      content: "";
      position: absolute;
      inset-block-start: calc(var(--ds-hairline) + (1lh - var(--tag-square)) / 2);
      inset-inline-start: var(--ds-space-1);
      width: var(--tag-square);
      height: var(--tag-square);
      border: 0.13em solid;
    }

    .ds-tag--ok:where(:not(a, button))::before {
      padding: 0.13em;
      background: currentcolor content-box;
    }

    .ds-tag--busy:where(:not(a, button))::before {
      padding-block-start: 0.26em;
      background: currentcolor content-box;
    }

    .ds-tag--warn:where(:not(a, button))::before {
      border-width: 0.24em;
    }

    .ds-tag--danger:where(:not(a, button))::before {
      background: currentcolor;
    }

    /* Loud only for what needs someone: when every state has a block, none is seen. */
    .ds-tag--warn:where(:not(a, button)) {
      background: var(--ds-warn-tint);
      font-weight: var(--ds-weight-strong);
    }

    .ds-tag--danger:where(:not(a, button)) {
      background: var(--ds-danger-tint);
      font-weight: var(--ds-weight-strong);
    }

    /* What acts is a bordered word. */
    .ds-tag:where(a, button),
    .ds-demo__chips > button {
      --tag-word: var(--tag-ink);
      --tag-ground: transparent;
      position: relative;
      padding: 0 var(--ds-space-1);
      border: var(--ds-hairline) solid var(--tag-ink);
      letter-spacing: var(--ds-label-track);
      text-transform: uppercase;
    }

    /* An action without a tone of its own stands on the raised one. A choice is not an action. */
    .ds-tag:where(a, button):where(:not([aria-pressed], [aria-current], [class*="ds-tag--"])),
    .ds-demo__chips > button:where(:not([aria-pressed])) {
      --tag-word: var(--ds-text);
      --tag-ground: var(--ds-raised);
    }

    /* The main action: the one ink fill. */
    .ds-tag--primary:where(a, button) {
      --tag-ink: var(--ds-text);
      --tag-word: var(--ds-bg);
      --tag-ground: var(--ds-text);
    }

    /* A control inverts: the border colour becomes the fill, so the status stays legible while
       the element says it acts. A plain tag lighting up and then doing nothing would lie. */
    a.ds-tag,
    button.ds-tag,
    .ds-demo__chips > button {
      cursor: pointer;
      text-decoration: none;
      color: var(--tag-word);
      background: var(--tag-ground);
      transition:
        background 90ms linear,
        color 90ms linear;
    }

    a.ds-tag:is(:hover, :focus-visible),
    button.ds-tag:is(:hover, :focus-visible),
    .ds-demo__chips > button:is(:hover, :focus-visible) {
      background: var(--tag-ink);
      color: var(--ds-bg);
    }

    /* Filled at rest, so it inverts the other way. */
    a.ds-tag--primary:is(:hover, :focus-visible),
    button.ds-tag--primary:is(:hover, :focus-visible) {
      background: var(--ds-bg);
      color: var(--ds-text);
    }

    /* What is chosen is bold with a bar along its foot, never a fill. The bold is a stroke on the
       same letters: a strong weight is wider, and a demo script's chips have no place to keep its
       room. The bar is one edge of a box laid over the whole tag, so it follows the corners. */
    .ds-tag:where(a, button):where([aria-pressed="true"], [aria-current="page"]),
    .ds-demo__chips > button[aria-pressed="true"] {
      -webkit-text-stroke: 0.04em currentcolor;
    }

    .ds-tag:where(a, button):where([aria-pressed="true"], [aria-current="page"])::before,
    .ds-demo__chips > button[aria-pressed="true"]::before {
      content: "";
      position: absolute;
      inset: calc(-1 * var(--ds-hairline));
      border-block-end: calc(3 * var(--ds-hairline)) solid currentcolor;
      border-radius: inherit;
      pointer-events: none;
    }

    /* A button whose post is under way: src/client/submit.js marks it busy. It stops acting and
       counts dots, so a second press does not post twice. */
    button.ds-tag[aria-busy="true"] {
      pointer-events: none;
      cursor: progress;
    }

    button.ds-tag[aria-busy="true"]::after {
      content: "...";
      display: inline-block;
      white-space: nowrap;
      overflow-wrap: normal;
      width: 0;
      overflow: hidden;
      vertical-align: bottom;
      animation: ds-tag-dots 1.2s steps(4, jump-none) infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      button.ds-tag[aria-busy="true"]::after {
        width: 3ch;
        animation: none;
      }
    }

    @keyframes ds-tag-dots {
      to {
        width: 3ch;
      }
    }
  }
</style>
