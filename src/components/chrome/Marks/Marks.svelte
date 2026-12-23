<div class="ds-marks" aria-hidden="true">
  <i class="ds-marks__mark"></i><i class="ds-marks__mark"></i><i class="ds-marks__mark"></i><i
    class="ds-marks__mark"
  ></i>
</div>

<style>
  /* Crossed hairlines outside the trim, centred on the sheet's corners; the Page sheet is their
     positioned ancestor. Two pseudo-elements per mark, not a gradient: a hairline is a box. */
  .ds-marks__mark {
    position: absolute;
    width: var(--ds-space-3);
    height: var(--ds-space-3);
  }

  .ds-marks__mark::before,
  .ds-marks__mark::after {
    content: '';
    position: absolute;
    background: var(--ds-line);
  }

  .ds-marks__mark::before {
    inset-inline: 0;
    top: 50%;
    height: var(--ds-hairline);
    translate: 0 -50%;
  }

  .ds-marks__mark::after {
    inset-block: 0;
    left: 50%;
    width: var(--ds-hairline);
    translate: -50% 0;
  }

  .ds-marks__mark:nth-child(1) {
    top: calc(var(--ds-space-3) / -2);
    left: calc(var(--ds-space-3) / -2);
  }

  .ds-marks__mark:nth-child(2) {
    top: calc(var(--ds-space-3) / -2);
    right: calc(var(--ds-space-3) / -2);
  }

  .ds-marks__mark:nth-child(3) {
    bottom: calc(var(--ds-space-3) / -2);
    left: calc(var(--ds-space-3) / -2);
  }

  .ds-marks__mark:nth-child(4) {
    right: calc(var(--ds-space-3) / -2);
    bottom: calc(var(--ds-space-3) / -2);
  }

  /* The wall's padding is too thin on a phone for a mark to sit in. */
  @media (max-width: 720px) {
    .ds-marks {
      display: none;
    }
  }
</style>
