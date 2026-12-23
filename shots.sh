#!/usr/bin/env bash
# Capture the reference page into screenshots/, a file per tab.
#
# These are committed. A design system that can only be seen by running it is one nobody links to
# in a conversation, and the whole point of the reference page is to be pointed at.
#
# Full-page captures at 1280 wide. The first theme's day scheme gets every tab, and again at phone
# width, because what changes shape at 390px is exactly what somebody will ask about. Every other
# theme and scheme gets the Core tab: the palette and the type, which are all that a theme changes.
#
# ./shots.sh core console - those tabs only, while a change is still moving; all of them to commit.
set -euo pipefail
cd "$(dirname "$0")"
# webshot belongs to the monorepo this checkout usually sits in, not to this repository, so it is
# looked for above it. Standalone, there is none: a skip.
LAB="$(git -C .. rev-parse --show-toplevel 2>/dev/null || true)"
WEBSHOT="$LAB/tools/AGENTS/skills/webshot"

command -v node >/dev/null 2>&1 || {
  echo "node not installed" >&2
  exit 77
}
[ -d node_modules ] || {
  echo "node_modules missing - run 'npm ci' in $(pwd) first" >&2
  exit 77
}
[ -d "$WEBSHOT" ] || {
  echo "webshot not found at $WEBSHOT" >&2
  exit 77
}
PYTHON=(uv run --locked --project "$LAB" --no-sync python)
"${PYTHON[@]}" -c "import playwright" 2>/dev/null || {
  echo "playwright missing - run $WEBSHOT/shot.sh --setup" >&2
  exit 77
}

BUILD="$(mktemp -d)"
trap 'rm -rf "$BUILD"' EXIT
node bin/ds.js build --out "$BUILD" >/dev/null

"${PYTHON[@]}" scripts/shots.py "$BUILD" "$WEBSHOT" "$@"
