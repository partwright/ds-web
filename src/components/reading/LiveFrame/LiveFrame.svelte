<script>
  import { escape } from '../../../highlight/highlight.js';
  import SourceView from '../SourceView/SourceView.svelte';

  /**
   * A snippet rendered beside its source. The frame is filled by the client from the source, so
   * the snippet ships once. `lines` is the highlighted source, escaped `code` when absent;
   * `styles` is CSS the frame loads after the page's, for a snippet of another library's classes.
   * @type {{ code: string, lines?: string[], title?: string, styles?: string }}
   */
  let { code, lines, title = 'Live example', styles } = $props();
  const shown = $derived(lines ?? escape(code.replace(/\n$/, '')).split('\n'));
</script>

<div class="ds-live-frame">
  <iframe class="ds-live-frame__frame" sandbox="allow-same-origin" {title} data-ds-live={styles ?? ''}
  ></iframe>
  <div class="ds-live-frame__src"><SourceView lines={shown} /></div>
</div>

<style>
  /* Frame and source side by side while both fit, stacked below that. */
  .ds-live-frame {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, calc(18 * var(--ds-size-base))), 1fr));
    gap: var(--ds-space-3);
    align-items: start;
  }

  .ds-live-frame__frame {
    display: block;
    width: 100%;
    min-height: calc(3 * var(--ds-size-base));
    border: var(--ds-hairline) solid var(--ds-line);
    background: var(--ds-bg);
  }

  .ds-live-frame__src {
    min-width: 0;
  }
</style>
