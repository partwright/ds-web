<script>
  /** @type {{ dotted?: boolean }} */
  let { dotted = false } = $props();
</script>

<hr class={['ds-rule', dotted && 'ds-rule--dotted']} />

<style>
  /* Solid divides; dotted relates: a link between two things, or a thing not settled yet.
     Never dotted because it looks lighter. */
  .ds-rule {
    border-top: var(--ds-hairline) solid var(--ds-line);
  }

  /* Drawn, not bordered: a dotted border ties the dot to the border width, a smear at a
     hairline and squares above it. Two tokens make the dot a theme value and the pitch a
     decision. */
  .ds-rule--dotted {
    border-top: 0;
    height: var(--ds-dot);
    /* stylelint-disable-next-line function-disallowed-list -- CLAUDE.md: dots come from --ds-dot and --ds-dot-pitch, never border-style: dotted */
    background-image: radial-gradient(circle closest-side, var(--ds-line) 98%, transparent);
    background-size: var(--ds-dot-pitch) var(--ds-dot);
    background-repeat: repeat-x;
  }
</style>
