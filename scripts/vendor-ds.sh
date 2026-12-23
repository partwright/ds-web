#!/usr/bin/env bash
# A consumer copies this file into its own scripts/ unchanged; docs/consuming.md says why and how.
set -euo pipefail

# Where a tag is cloned from on a machine whose checkout up the tree lacks it, or has none: the
# public repository; ds-mobile's cached clone passes its web checkout in the environment instead.
DS_GIT="${DS_GIT:-https://github.com/partwright/ds-web.git}"

usage() {
  cat <<'USAGE'
usage: scripts/vendor-ds.sh [--copy]

Puts the design system at vendor/design-system, then writes vendor/layouts.json from `ds layouts`.

  tag = "vX.Y.Z" in ds.toml   clone the design system at that tag once into
                              ~/.cache/design-system/<tag>/, install and build it there, and
                              link vendor/design-system to it
  no tag                      link the checkout found up the tree, rebuilding its renderer when
                              its source is newer than the last build
  --copy                      a real copy instead of the link, for a Docker context

Exit 77 without node, or without git in tag mode.
USAGE
}

mode="link"
case "${1:-}" in
  "") ;;
  --copy) mode="copy" ;;
  -h | --help) usage; exit 0 ;;
  *) usage >&2; exit 2 ;;
esac

cd "$(dirname "$0")/.."
command -v node >/dev/null || { echo "node not installed" >&2; exit 77; }

# The first repository up the tree that holds the system: the one holding this project, or, for a
# project that is its own checkout inside the lab, the one holding that.
checkout() {
  local dir root
  dir="$(dirname "$PWD")"
  while root="$(git -C "$dir" rev-parse --show-toplevel 2>/dev/null)"; do
    if [ -d "$root/projects/design-system/ds-web" ]; then
      echo "$root/projects/design-system/ds-web"
      return
    fi
    dir="$(dirname "$root")"
  done
  echo "no repository above $PWD holds projects/design-system/ds-web" >&2
  exit 1
}

tagged() {
  local source
  source="$(checkout 2>/dev/null)" || return 1
  git -C "$source" rev-parse --quiet --verify "refs/tags/$1" >/dev/null || return 1
  echo "file://$source"
}

# Command substitution drops errexit in bash 3.2, so these functions exit on failure by hand.

# A tag is immutable, so its build is cached once per machine; built in a scratch folder and moved
# into place, so a failed or concurrent build never leaves a half-made one behind.
pinned() {
  local tag="$1" cache="$HOME/.cache/design-system" url build
  command -v git >/dev/null || { echo "git not installed" >&2; exit 77; }
  if [ ! -f "$cache/$tag/dist/ssr/render.js" ]; then
    # The checkout wins when it holds the tag, so a release needs no push to be used here.
    url="$(tagged "$tag")" || url="$DS_GIT"
    mkdir -p "$cache"
    build="$(mktemp -d "$cache/.$tag.XXXXXX")"
    # Expanded now: the local is gone by the time the trap runs.
    trap "rm -rf '$build'" EXIT
    # The LFS files are review screenshots: skipped, so a machine without git-lfs clones alike.
    GIT_LFS_SKIP_SMUDGE=1 git -c advice.detachedHead=false clone --quiet --branch "$tag" --depth 1 \
      "$url" "$build/ds" || exit 1
    (cd "$build/ds" && npm ci --silent && npm run prepare --silent) >&2 || exit 1
    rm -rf "${cache:?}/$tag"
    mv "$build/ds" "$cache/$tag" || exit 1
  fi
  echo "$cache/$tag"
}

live() {
  local source
  source="$(checkout)" || exit 1
  [ -d "$source/node_modules" ] || (cd "$source" && npm ci --silent) || exit 1
  if [ ! -f "$source/dist/ssr/render.js" ] ||
    [ -n "$(find "$source/src" "$source/themes" -newer "$source/dist/ssr/render.js" -type f | head -1)" ]; then
    (cd "$source" && npm run build:ssr --silent) >&2 || exit 1
  fi
  echo "$source"
}

tag="$(grep -m1 '^tag = "' ds.toml 2>/dev/null | cut -d'"' -f2 || true)"
if [ -n "$tag" ]; then source="$(pinned "$tag")"; else source="$(live)"; fi

mkdir -p vendor
rm -rf vendor/design-system
if [ "$mode" = "copy" ]; then
  # All of it bar the history: a hand-picked list missed a file the CLI imports.
  mkdir -p vendor/design-system
  (cd "$source" && tar -cf - --exclude ./.git .) | (cd vendor/design-system && tar -xf -)
else
  ln -s "$source" vendor/design-system
fi
# The story layout table for a consumer that builds prompts from it: the renderer's own, never a
# hand copy.
node vendor/design-system/bin/ds.js layouts >vendor/layouts.json
echo "vendor/design-system: ${tag:-live} from $source"
