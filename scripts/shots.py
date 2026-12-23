"""Capture the built reference page into screenshots/: shots.py BUILD WEBSHOT [AREA ...]."""

import functools
import http.server
import sys
import threading
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

OUT = Path("screenshots")
WIDE, PHONE = (1280, 900), (390, 844)
# A browser each; past this the captures wait on one another.
WORKERS = 5
# Every theme changes the palette and the type, and this tab shows all of both.
THEMED = "core"
# The tabs of reference/App.svelte, longest first, so no worker ends on one.
AREAS = ("story", "core", "chrome", "reading", "console")
LOOKS = (("mono", "dark"), ("mono", "white"), ("mono", "black"), ("catppuccin", "light"), ("catppuccin", "dark"))
DRAWN_MS = 10_000
# Where every endless animation stands: far enough in for a sweep and its dots to show.
FRAME_MS = 700
# The page comes from this machine whole: drawn means loaded, faces in, images decoded, a frame painted.
# A lazy image below the fold never starts by itself, and its decode never settles.
DRAWN = """async ([limit, frame]) => {
  const images = [...document.images];
  for (const image of images) image.loading = 'eager';
  const drawn = (async () => {
    await document.fonts.ready;
    await Promise.all(images.map((image) => image.decode().catch(() => {})));
    // Held still, or a sweep caught elsewhere is a changed file with no change in it.
    for (const motion of document.getAnimations()) {
      if (motion.effect.getComputedTiming().endTime === Infinity) {
        motion.pause();
        motion.currentTime = frame;
      } else motion.finish();
    }
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    return true;
  })();
  return Promise.race([drawn, new Promise((done) => setTimeout(() => done(false), limit))]);
}"""


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


class Server(http.server.ThreadingHTTPServer):
    # The default, 5, drops a stylesheet when every worker's browser asks at once.
    request_queue_size = 128


def jobs(areas):
    for area in areas:
        yield f"mono-light-{area}", "mono", "light", area, WIDE
        yield f"mono-light-mobile-{area}", "mono", "light", area, PHONE
    if THEMED in areas:
        for theme, scheme in LOOKS:
            yield f"{theme}-{scheme}-{THEMED}", theme, scheme, THEMED, WIDE


def capture(base, executable, batch):
    from playwright.sync_api import sync_playwright

    with sync_playwright() as pw:
        # The GPU smooths an edge a little differently from run to run.
        browser = pw.chromium.launch(executable_path=executable, args=["--disable-gpu"])
        for name, theme, scheme, area, (width, height) in batch:
            page = browser.new_page(viewport={"width": width, "height": height})
            lost = []
            page.on("requestfailed", lambda request, lost=lost: lost.append(request.url))
            page.goto(f"{base}/reference/index.html?theme={theme}&scheme={scheme}#/{area}", wait_until="load")
            if not page.evaluate(DRAWN, [DRAWN_MS, FRAME_MS]):
                raise TimeoutError(f"{name}: not drawn after {DRAWN_MS} ms")
            if lost:
                raise ConnectionError(f"{name}: drawn without {', '.join(lost)}")
            page.screenshot(path=OUT / f"{name}.png", full_page=True)
            page.close()
        browser.close()
    return [name for name, *_ in batch]


def main():
    build, webshot, *asked = sys.argv[1:]
    if unknown := set(asked) - set(AREAS):
        sys.exit(f"no such tab: {', '.join(sorted(unknown))}; one of {', '.join(AREAS)}")
    sys.path.insert(0, webshot)
    from browser_config import load_browser_config, pick_browser

    executable = pick_browser(load_browser_config(), None).executable
    server = Server(("127.0.0.1", 0), functools.partial(Quiet, directory=build))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}"

    todo = list(jobs(asked or AREAS))
    OUT.mkdir(exist_ok=True)
    batches = [batch for i in range(WORKERS) if (batch := todo[i::WORKERS])]
    with ProcessPoolExecutor(len(batches)) as pool:
        done = [n for names in pool.map(capture, *zip(*((base, executable, b) for b in batches))) for n in names]
    if not asked:
        # A capture whose tab is gone would otherwise outlive it.
        for stale in set(OUT.glob("*.png")) - {OUT / f"{name}.png" for name in done}:
            stale.unlink()
    print("captured:", *(f"  {OUT / name}.png" for name in sorted(done)), sep="\n")


if __name__ == "__main__":
    main()
