#!/usr/bin/env bash
# The build. What ships is what a consuming project links or inlines: ds.css, ds.js, one
# theme-<name>.css per theme, the reference page under reference/ and the story specimen under
# story/, both part of the artifact on purpose - a specimen that lives only on the author's
# machine is one nobody can check their work against.
set -euo pipefail
cd "$(dirname "$0")"
OUT="${LAB_DIST:-$(git rev-parse --show-toplevel)/dist/ds-web}"

command -v node >/dev/null 2>&1 || {
  echo "node not installed" >&2
  exit 77
}
[ -d node_modules ] || {
  echo "node_modules missing - run 'npm ci' in $(pwd) first" >&2
  exit 77
}

echo "built:"
node bin/ds.js build --out "$OUT" | sed "s|$OUT|  dist/ds-web|"
node bin/ds.js render story examples/story/story.toml --out "$OUT/story" | sed "s|$OUT|  dist/ds-web|"
