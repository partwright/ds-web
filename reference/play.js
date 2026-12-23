// The reference page's play buttons: each `[data-ds-play]` specimen runs its state change on a
// timer, so the owner watches the motion and not only the end states. Reference only: a consumer
// never plays a component. Under reduced motion each state holds twice as long and a progress
// steps in quarters instead of running smoothly; the components' own transitions are already off.
{
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  /** @param {number} ms */
  const wait = (ms) => new Promise((done) => setTimeout(done, reduced.matches ? ms * 2 : ms));

  /** @type {Record<string, (stage: Element) => Promise<void>>} */
  const plays = {
    async check(stage) {
      const boxes = [...stage.querySelectorAll('input[type="checkbox"]')].map((b) => /** @type {HTMLInputElement} */ (b));
      for (let i = 0; i < 4; i++) {
        for (const box of boxes) box.checked = !box.checked;
        await wait(500);
      }
    },
    // The value steps through every option and back to where it was; no change event, which
    // would post a [data-ds-submit] select's form.
    async select(stage) {
      const selects = [...stage.querySelectorAll('select')];
      const most = Math.max(...selects.map((s) => s.options.length));
      const start = selects.map((s) => s.selectedIndex);
      for (let i = 1; i <= most; i++) {
        selects.forEach((s, k) => (s.selectedIndex = (start[k] + i) % s.options.length));
        await wait(700);
      }
      selects.forEach((s, k) => (s.selectedIndex = start[k]));
    },
    async fold(stage) {
      const folds = [...stage.querySelectorAll('details')];
      for (let i = 0; i < 4; i++) {
        for (const fold of folds) fold.open = !fold.open;
        await wait(900);
      }
    },
    // Through tabs.js's own event, as a strip arriving at a shared id does: it switches without
    // writing the hash or scrolling the page.
    async tabs(stage) {
      const tabs = [...stage.querySelectorAll('a[data-ds-tab]')].map((t) => /** @type {HTMLElement} */ (t));
      const at = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-current') === 'page'));
      for (let i = 1; i <= tabs.length; i++) {
        const id = tabs[(at + i) % tabs.length].dataset.dsTab;
        stage.dispatchEvent(new CustomEvent('ds-tab', { bubbles: true, detail: { id } }));
        await wait(800);
      }
    },
    async stale(stage) {
      const regions = stage.querySelectorAll('[data-ds-refresh]');
      for (let i = 0; i < 2; i++) {
        for (const region of regions) region.toggleAttribute('data-ds-stale');
        await wait(1200);
      }
    },
    async busy(stage) {
      const marked = stage.querySelectorAll('[data-ds-refresh], form, button[type="submit"]');
      for (const el of marked) el.setAttribute('aria-busy', 'true');
      await wait(2400);
      for (const el of marked) el.removeAttribute('aria-busy');
    },
    async progress(stage) {
      const bars = [...stage.querySelectorAll('progress[value]')].map((b) => /** @type {HTMLProgressElement} */ (b));
      /** @param {number} share */
      const set = (share) => {
        for (const bar of bars) {
          bar.value = share * bar.max;
          const out = bar.closest('[data-ds-progress]')?.querySelector('output');
          if (out) out.textContent = `${Math.round(share * 100)}%`;
        }
      };
      const ends = bars.map((bar) => bar.value / bar.max);
      if (reduced.matches) {
        for (const share of [0, 0.25, 0.5, 0.75, 1]) {
          set(share);
          await wait(400);
        }
      } else {
        const length = 2000;
        const start = performance.now();
        await new Promise((done) => {
          /** @param {number} now */
          const frame = (now) => {
            const share = Math.min(1, (now - start) / length);
            set(share);
            if (share < 1) requestAnimationFrame(frame);
            else done(undefined);
          };
          requestAnimationFrame(frame);
        });
      }
      await wait(600);
      bars.forEach((bar, k) => (bar.value = ends[k] * bar.max));
      for (const bar of bars) {
        const out = bar.closest('[data-ds-progress]')?.querySelector('output');
        if (out) out.textContent = `${Math.round((bar.value / bar.max) * 100)}%`;
      }
    },
  };

  for (const specimen of document.querySelectorAll('[data-ds-play]')) {
    const button = specimen.querySelector('[data-ds-play-run]');
    const stage = specimen.firstElementChild;
    const play = plays[/** @type {HTMLElement} */ (specimen).dataset.dsPlay ?? ''];
    if (!(button instanceof HTMLButtonElement) || !stage || !play) continue;
    button.addEventListener('click', async () => {
      button.disabled = true;
      button.setAttribute('aria-pressed', 'true');
      try {
        await play(stage);
      } finally {
        button.disabled = false;
        button.setAttribute('aria-pressed', 'false');
      }
    });
  }
}
