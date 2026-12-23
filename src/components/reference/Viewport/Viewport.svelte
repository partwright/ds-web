<script>
  /**
   * The reference page again in a frame of a device's width, so the components' own media
   * queries answer to it. reference/picker.js sets the frame's `src` and `width`.
   * @type {{ title: string }}
   */
  let { title } = $props();
</script>

<div class="ds-viewport" data-ds-viewport hidden>
  <iframe class="ds-viewport__frame" {title}></iframe>
</div>

<style>
  /* A device is a floating object: framed on every side, centred on the wall. */
  .ds-viewport:not([hidden]) {
    display: grid;
    justify-items: center;
    padding: var(--ds-space-4) var(--ds-gutter);
    background: var(--ds-mat);
  }

  /* The width is the device's viewport, so the frame's hairline sits outside it. */
  .ds-viewport__frame {
    box-sizing: content-box;
    display: block;
    max-inline-size: 100%;
    block-size: 100dvh;
    background: var(--ds-bg);
    border: var(--ds-hairline) solid var(--ds-line);
    border-radius: var(--ds-radius);
  }
</style>
