// Demos are the explainer's own code; the page's script hands its table to this.

/**
 * Draws every `[data-demo]` element with the demo its name keys.
 * @param {Record<string, (root: HTMLElement) => void>} demos
 */
export function mountDemos(demos) {
  for (const node of document.querySelectorAll('[data-demo]')) {
    const root = /** @type {HTMLElement} */ (node);
    demos[root.dataset.demo ?? ''](root);
  }
}
