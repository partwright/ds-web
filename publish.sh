#!/usr/bin/env bash
# Publishes the local tag v<version> to GitHub (docs/releasing.md); the release workflow builds and
# uploads its assets once the tag lands. GitHub's main is this checkout's main: the push takes it
# up to the tag's commit, fast-forward only.
#   publish.sh VERSION            refuse unless every check passes, then push main and the tag
#   publish.sh --dry-run VERSION  the checks as warnings, then scripts/release.sh in a worktree
#                                 of the tag, as the workflow runs it; nothing pushed
# Dry-run assets land in dist/release/v<version>.
set -euo pipefail
cd "$(dirname "$0")"
REPO=partwright/ds-web
BRANCH=main

dry=""
[ "${1:-}" = "--dry-run" ] && { dry=1; shift; }
version=${1:?usage: publish.sh [--dry-run] VERSION}
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "publish: $version is not X.Y.Z" >&2; exit 2; }
tag=v$version
for tool in gh git git-lfs node; do
  command -v "$tool" >/dev/null || { echo "publish: $tool not installed" >&2; exit 77; }
done

problems=()
[ -z "$(git status --porcelain)" ] || problems+=("uncommitted or untracked files")
[ "$(git branch --show-current)" = "$BRANCH" ] || problems+=("not on $BRANCH")
commit=$(git rev-parse -q --verify "refs/tags/$tag^{commit}") || {
  echo "publish: no local tag $tag: cut the release first (docs/consuming.md#releasing)" >&2
  exit 1
}
git merge-base --is-ancestor "$commit" "$BRANCH" || problems+=("$tag is not on $BRANCH")
pinned=$(git show "$commit:package.json" | node -e 'process.stdout.write(JSON.parse(require("fs").readFileSync(0)).version)')
[ "$pinned" = "$version" ] || problems+=("package.json at ${commit:0:7} says $pinned")
notes=$(git show "$commit:CHANGELOG.md" | awk -v v="$version" '
  index($0, "## " v " - ") == 1 { on = 1; next }
  on && /^## / { exit }
  on { print }')
[ -n "$notes" ] || problems+=("CHANGELOG.md has no '## $version - <date>' section")
origin=$(git remote get-url origin 2>/dev/null || true)
[[ "$origin" == *"github.com"[:/]"$REPO"* ]] || problems+=("origin is '$origin', not $REPO")
listed=$(git ls-remote origin "refs/tags/$tag" "refs/tags/$tag^{}" 2>/dev/null) ||
  { echo "publish: origin unreachable" >&2; exit 77; }
# A peeled line, when present, is the commit an annotated tag names.
remote=$(awk '{print $1}' <<<"$listed" | tail -1)
[ -z "$remote" ] || [ "$remote" = "$commit" ] || problems+=("$tag on GitHub is ${remote:0:7}, not ${commit:0:7}")
gh release view "$tag" --repo "$REPO" >/dev/null 2>&1 && problems+=("release $tag exists on $REPO")
[ -n "$dry" ] || gh auth status >/dev/null 2>&1 || problems+=("gh not logged in")
if [ ${#problems[@]} -gt 0 ]; then
  printf 'publish: %s\n' "${problems[@]}" >&2
  [ -n "$dry" ] || exit 1
  echo "publish: dry run goes on; a real run stops here" >&2
fi

if [ -n "$dry" ]; then
  out=$PWD/dist/release/$tag
  work=$(mktemp -d)
  # A worktree at the commit: the tag's tree alone, sharing this checkout's objects, so nothing is
  # repacked as a clone would. Without the LFS screenshots: the build never reads them.
  GIT_LFS_SKIP_SMUDGE=1 git worktree add --quiet --detach "$work/ds" "$commit"
  trap 'git worktree remove --force "$work/ds" 2>/dev/null || true; rm -rf "$work"' EXIT
  [ -x "$work/ds/scripts/release.sh" ] || { echo "publish: $tag predates scripts/release.sh" >&2; exit 1; }
  "$work/ds/scripts/release.sh" "$version" "$out"
  echo "publish: dry run, nothing pushed; GitHub's main would be ${commit:0:7}; notes:"
  cat "$out/notes.md"
  exit 0
fi

# The objects first, so the push never rests on git-lfs having installed its pre-push hook.
git lfs push origin "$commit"
git push --atomic origin "$commit:refs/heads/main" "$commit:refs/tags/$tag"
# The run the tag started; GitHub lists it a few seconds after the push.
run=""
for _ in 1 2 3 4 5 6 7 8 9 10; do
  run=$(gh run list --repo "$REPO" --workflow release.yml --commit "$commit" --limit 1 --json url -q '.[0].url' 2>/dev/null || true)
  [ -z "$run" ] || break
  sleep 3
done
echo "publish: pushed $tag as ${commit:0:7}; the release builds at ${run:-https://github.com/$REPO/actions/workflows/release.yml}"
