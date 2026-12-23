# Releasing

A version is cut locally first ([consuming.md](consuming.md#releasing)): bump, date, `git tag`.
Consumers on this machine build on that tag at once. Publishing it to GitHub is a second, separate
step, run when a build elsewhere needs the tag or a stranger should see it.

`publish.sh` only snapshots the tag and pushes it; the release is built by CI.
[`release.yml`](../.github/workflows/release.yml) runs on every pushed `v*` tag: it checks out the
tag, runs [`scripts/release.sh`](../scripts/release.sh) (refusing a version `package.json` or the
CHANGELOG lacks, then `npm ci`, the gate, both builds, the tarballs, `SHA256SUMS`) and runs `gh
release create` with the CHANGELOG section as the notes. `publish.sh --dry-run` runs the same script
in a clean clone of the tag, so a preview and the release cannot drift. Unlike local-llm and
sysroot, built on the Mac on purpose, this build takes about a minute with nothing a cold runner
pays extra for. [`check.yml`](../.github/workflows/check.yml) repeats the gate and build on every
push of `main`.

## Two histories

GitHub never sees this checkout's `main`. Its history before 1.14.0 carried working files that were
never meant to be public, and rewriting `main` here would fork it on every machine labsync keeps in
step: a diverged main checkout is a refusal there, not something it resolves. So `main` and the
v1.0.0 to v1.13.0 tags stay local and on the private mirror, and the public history is the local
branch `public`: one commit per release, each holding exactly its tag's tree, the first with no
parent. `publish.sh` makes that commit with `git commit-tree`, pushes it as GitHub's `main` and as
the tag there; the local tag stays on its `main` commit, so nothing a consumer pinned moves.

Never `git push origin main` or an old tag: GitHub refuses the first as a non-fast-forward, and the
second would publish the old history. `partlab push` holds this checkout, since `main` has no
upstream.

## LFS

`screenshots/*.png` live in Git LFS (`.gitattributes`): 15 review shots, about 14 MB, that only a
person reads. Nothing that builds or consumes the system reads them, so `publish.sh` and
`scripts/vendor-ds.sh` clone with `GIT_LFS_SKIP_SMUDGE=1`, and a machine without git-lfs gets a
working tree with pointers in their place. `publish.sh` runs `git lfs push origin` before the push
rather than rely on the pre-push hook git-lfs installs by itself; labsync carries the objects to the
mirror on its own.

## Steps

1. The version is tagged locally, `package.json` says it, and `CHANGELOG.md` has its `##
   X.Y.Z - <date>` section, which becomes the release notes.
2. `./publish.sh --dry-run X.Y.Z`: every check as a warning, then `scripts/release.sh` in a clean
   clone of the tag; assets in `dist/release/vX.Y.Z/`. Run it: a tag the workflow then fails on is
   public already and never moves.
3. `./publish.sh X.Y.Z`: refuses a missing local tag, a dirty tree, another branch than `main`, a
   version `package.json` does not hold, a missing CHANGELOG section, an origin other than
   `partwright/ds-web`, a GitHub tag on another commit, or an existing release. It moves `public` to
   the release's commit, pushes the LFS objects, then GitHub's `main` and the tag atomically, and
   prints the release run to watch. A run that failed after the push reuses that commit.
4. A release run that failed outside the tree (a flake, an outage): `gh run rerun`. A cause in the
   tree: the next version.

A published tag is never moved or deleted: a fix is the next version.

## What a release holds

The build runs on the tag's tree alone, a runner's checkout or a fresh clone, `npm ci` and
`./check.sh` first.

- `ds-web-X.Y.Z.tar.gz`: the source at the tag with `dist/ds.css`, `dist/ds.js` and
  `dist/ssr/render.js` built, the review screenshots left out. What `scripts/vendor-ds.sh` caches,
  without `node_modules`. `npm ci --omit=dev --ignore-scripts` is enough for `ds render`, `ds
  tokens` and `ds lint`; `ds build` needs the full `npm ci`, since it runs Vite.
- `ds-web-X.Y.Z-static.tar.gz`: what `dist.sh` writes, for a page that links the files: `ds.css`,
  `ds.js`, `theme-*.css`, the reference page and the story specimen.
- `SHA256SUMS`: both tarballs, `<sha>  <name>`, as `shasum -a 256 -c` reads it.

The tarballs are not byte-reproducible (tar records mtimes), so a dry run's hashes differ from the
release's.
