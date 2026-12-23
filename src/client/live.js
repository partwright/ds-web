// What an `iframe[data-ds-live]` does. The frame is sandboxed without scripts, so its snippet
// cannot run; it keeps the origin, so this page can set its height and scheme, which the
// snippet's own CSS cannot know. It inherits nothing from the page, so the page's sheets travel
// in, then the frame's body rules, then the snippet's own `data-ds-live` CSS.
{
  // The body of a live frame, after the page's sheets: it looks like the page it sits in.
  const FRAME_CSS = `html { height: auto; }
body {
  display: flow-root;
  margin: 0;
  padding: var(--ds-space-2);
  background: var(--ds-bg);
  color: var(--ds-text);
  font-family: var(--ds-font-sans);
  line-height: var(--ds-leading);
}`;

  const frames = /** @type {HTMLIFrameElement[]} */ ([...document.querySelectorAll('iframe[data-ds-live]')]);
  const root = document.documentElement;

  /** @param {HTMLIFrameElement} frame */
  const sync = (frame) => {
    const doc = frame.contentDocument;
    // Between navigations a frame has no root element.
    if (!doc?.documentElement) return;
    if (root.dataset.dsScheme) doc.documentElement.dataset.dsScheme = root.dataset.dsScheme;
    else delete doc.documentElement.dataset.dsScheme;
    frame.style.height = `${Math.ceil(doc.documentElement.getBoundingClientRect().height)}px`;
  };

  if (frames.length) {
    // A srcdoc frame resolves links against this page, so a linked sheet carries over as a link;
    // a theme the page switched off stays off.
    const sheets = [...document.querySelectorAll('style, link[rel="stylesheet"]')]
      .filter((node) => !(node instanceof HTMLLinkElement && node.disabled))
      .map((node) => node.outerHTML)
      .join('');
    for (const frame of frames) {
      const code = frame.parentElement?.querySelector('code');
      frame.addEventListener('load', () => sync(frame));
      // A hidden tab lays the frame out at no width; showing it, or a phone turning, re-fits it.
      new ResizeObserver(() => sync(frame)).observe(frame);
      const scheme = root.dataset.dsScheme ? ` data-ds-scheme="${root.dataset.dsScheme}"` : '';
      const own = document.createElement('style');
      own.textContent = `${FRAME_CSS}\n${frame.dataset.dsLive ?? ''}`;
      frame.srcdoc =
        `<!doctype html><html${scheme}><head><meta charset="utf-8">${sheets}${own.outerHTML}` +
        `</head><body>${code?.textContent ?? ''}</body></html>`;
    }
    new MutationObserver(() => frames.forEach(sync)).observe(root, {
      attributes: true,
      attributeFilter: ['data-ds-scheme'],
    });
  }
}
