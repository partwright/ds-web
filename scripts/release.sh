#!/usr/bin/env bash
# The release assets of the tree this script sits in (docs/releasing.md): gated and built, two
# tarballs, SHA256SUMS and the CHANGELOG's section as notes.md. Run by the release workflow on a
# pushed tag and by `publish.sh --dry-run` in a worktree at the tag, so both build alike.
#   scripts/release.sh VERSION OUT
set -euo pipefail
cd "$(dirname "$0")/.."
version=${1:?usage: scripts/release.sh VERSION OUT}
out=${2:?usage: scripts/release.sh VERSION OUT}
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "release: $version is not X.Y.Z" >&2; exit 2; }
for tool in git node npm shasum tar; do
  command -v "$tool" >/dev/null || { echo "release: $tool not installed" >&2; exit 77; }
done

pinned=$(node -p 'require("./package.json").version')
[ "$pinned" = "$version" ] || { echo "release: package.json says $pinned, not $version" >&2; exit 1; }
notes=$(awk -v v="$version" '
  index($0, "## " v " - ") == 1 { on = 1; next }
  on && /^## / { exit }
  on { print }' CHANGELOG.md)
[ -n "$notes" ] || { echo "release: CHANGELOG.md has no '## $version - <date>' section" >&2; exit 1; }

rm -rf "$out" && mkdir -p "$out"
out=$(cd "$out" && pwd -P)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
start=$SECONDS

npm ci --silent
./check.sh
src="ds-web-$version"
LAB_DIST="$work/static/$src-static" ./dist.sh

# The source with the renderer built: what scripts/vendor-ds.sh caches, without node_modules.
GIT_LFS_SKIP_SMUDGE=1 git archive --prefix="$src/" HEAD | tar -x -C "$work"
# The review shots are LFS pointers here and nothing reads them; the static tarball is the page.
rm -rf "${work:?}/$src/screenshots"
mkdir -p "$work/$src/dist"
cp -R dist/ds.css dist/ds.js dist/ssr "$work/$src/dist/"
# COPYFILE_DISABLE: no AppleDouble ._ files from a Mac's tar
COPYFILE_DISABLE=1 tar -C "$work" -czf "$out/$src.tar.gz" "$src"
COPYFILE_DISABLE=1 tar -C "$work/static" -czf "$out/$src-static.tar.gz" "$src-static"
(cd "$out" && shasum -a 256 "$src.tar.gz" "$src-static.tar.gz" >SHA256SUMS)
printf '%s\n\nAssets checked by SHA256SUMS; docs/releasing.md says what each holds.\n' "$notes" >"$out/notes.md"
echo "release: built $version from $(git rev-parse --short HEAD) in $((SECONDS - start)) s"
(cd "$out" && ls -l && cat SHA256SUMS)
