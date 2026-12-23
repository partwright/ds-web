<script>
  /**
   * A native progress bar under its label. Without `value` it is indeterminate: work under way
   * whose end is not known. With one, the share done is read out beside the label.
   * @type {{ label: string, value?: number, max?: number }}
   */
  let { label, value, max = 1 } = $props();
  const share = $derived(value === undefined ? '' : `${Math.round((100 * value) / max)}%`);
</script>

<div class="ds-progress" data-ds-progress>
  <span class="ds-progress__label">{label}</span>
  {#if share}<output class="ds-progress__share">{share}</output>{/if}
  <span class="ds-progress__track">
    <progress class="ds-progress__bar" {value} {max} aria-label={label}></progress>
  </span>
</div>

<style>
  /* What is happening and how far, as a label row over a hairline track: the one fill, the
     accent, is the part done. */
  .ds-progress {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: baseline;
    gap: var(--ds-space-1) var(--ds-space-2);
    min-width: 0;
  }

  .ds-progress__label,
  .ds-progress__share {
    color: var(--ds-muted);
    font-size: var(--ds-label-size);
    font-weight: var(--ds-weight-label);
    letter-spacing: var(--ds-label-track);
    text-transform: uppercase;
    overflow-wrap: anywhere;
  }

  .ds-progress__share {
    font-variant-numeric: tabular-nums;
  }

  /* The track floats clear of the row, so it may take the theme's radius. */
  .ds-progress__track {
    position: relative;
    display: block;
    grid-column: 1 / -1;
    height: var(--ds-space-1);
    overflow: hidden;
    border: var(--ds-hairline) solid var(--ds-line);
    border-radius: var(--ds-radius);
  }

  .ds-progress__bar {
    display: block;
    width: 100%;
    height: 100%;
    appearance: none;
    border: 0;
    background: transparent;
    color: var(--ds-accent);
  }

  .ds-progress__bar::-webkit-progress-bar {
    background: transparent;
  }

  .ds-progress__bar::-webkit-progress-value {
    background: var(--ds-accent);
    transition: inline-size 120ms linear;
  }

  .ds-progress__bar::-moz-progress-bar {
    background: var(--ds-accent);
  }

  /* Indeterminate: a block of the accent crossing the track, since no share is true. */
  .ds-progress__track:has(:indeterminate)::after {
    content: '';
    position: absolute;
    inset-block: 0;
    left: -30%;
    width: 30%;
    background: var(--ds-accent);
    animation: ds-progress-cross 1.4s linear infinite;
  }

  @keyframes ds-progress-cross {
    to {
      left: 100%;
    }
  }

  /* Without motion the track is dotted, the style's mark for a thing not settled. */
  @media (prefers-reduced-motion: reduce) {
    .ds-progress__track:has(:indeterminate)::after {
      left: 0;
      width: 100%;
      animation: none;
      background: none;
      /* stylelint-disable-next-line function-disallowed-list -- CLAUDE.md: dots come from --ds-dot and --ds-dot-pitch, never border-style: dotted */
      background-image: radial-gradient(circle closest-side, var(--ds-accent) 98%, transparent);
      background-position: left center;
      background-size: var(--ds-dot-pitch) var(--ds-dot);
      background-repeat: repeat-x;
    }
  }
</style>
