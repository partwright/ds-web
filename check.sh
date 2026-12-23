#!/usr/bin/env bash
# The gate, cheapest question first:
#
#   1. Is every theme valid, every pair above its contrast floor, an app's theme extending one
#      included? Does each emit as Kotlin for the mobile half?
#   2. Do the ports still match: the tokens byte for byte against the Python output in
#      tests/golden, the highlighter against its self-test?
#   3. Is the source typed and clean: eslint with JSDoc, svelte-check, stylelint over the
#      component styles with the token-only rules?
#   4. Does the system obey its own consumer rule? reference/ is linted with exactly the `ds lint`
#      a consuming project gets.
#   5. Does the build still show everything? A component folder the reference does not draw, or a
#      ds-* class the built stylesheet defines and no reference page wears, fails.
#   6. Does the story specimen render standalone, its media copied and its viewer wired, and the
#      console specimen with its regions marked?
#
# Exit 77 without node 22 or node_modules: the root gate reports that as a skip.
set -euo pipefail
cd "$(dirname "$0")"

command -v node >/dev/null 2>&1 || {
  echo "node not installed" >&2
  exit 77
}
major="$(node -p 'process.versions.node.split(".")[0]')"
[ "$major" -ge 22 ] || {
  echo "node $major is older than 22" >&2
  exit 77
}
[ -d node_modules ] || {
  echo "node_modules missing - run 'npm ci' in $(pwd) first" >&2
  exit 77
}

node bin/ds.js tokens
# The consumers' copy-in script: a real run needs a tag, a clone and an install, so only parse it.
bash -n scripts/vendor-ds.sh
# No colour: a runner forces it, and the escape codes hide the summary from grep.
NO_COLOR=1 npx vitest run --reporter=dot 2>&1 | grep -E "^ +(Test Files|Tests) "
npx eslint . --max-warnings 0
npx svelte-check --tsconfig ./jsconfig.json --output machine 2>&1 | tail -n 1 | grep -q ' 0 ERRORS 0 WARNINGS ' || {
  npx svelte-check --tsconfig ./jsconfig.json >&2
  exit 1
}
npx stylelint "src/components/**/*.svelte" "src/css/reset.css" "reference/**/*.svelte"
node bin/ds.js lint reference

OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT
node bin/ds.js build --out "$OUT" >/dev/null
node bin/ds.js tokens --kotlin --themes examples/themes --out "$OUT/kotlin" >/dev/null
node bin/ds.js render reading examples/reading/explainer.js --out "$OUT/render" --parts "$OUT/render/parts.json" >/dev/null
node bin/ds.js render story examples/story/story.toml --out "$OUT/story" --favicon /icon.svg --description 'A specimen' >/dev/null
# The story flags a caller with its media elsewhere uses: srcs kept as written, or read from --base.
mkdir -p "$OUT/doc" && cp examples/story/story.toml "$OUT/doc/"
node bin/ds.js render story --linked --lang ru "$OUT/doc/story.toml" --base examples/story --out "$OUT/linked" >/dev/null
node bin/ds.js render story "$OUT/doc/story.toml" --base examples/story --out "$OUT/based" >/dev/null
node bin/ds.js render console examples/console/console.json --out "$OUT/console" >/dev/null
printf 'title = 1\n' >"$OUT/doc/bad.toml"
bad="$(node bin/ds.js render story "$OUT/doc/bad.toml" --out "$OUT/bad" 2>&1)" && { echo "ds render: an invalid story passed" >&2; exit 1; }
grep -q '^title: required$' <<<"$bad" && ! grep -q '    at ' <<<"$bad" || {
  echo "ds render: an invalid story should list its problems without a stack, got:" >&2
  echo "$bad" >&2
  exit 1
}

node - "$OUT" <<'JS'
// Reference completeness, and the rendered reading example carrying what it should.
const fs = require('node:fs');
const path = require('node:path');
const out = process.argv[2];
const problems = [];

const page = fs.readFileSync(path.join(out, 'reference', 'index.html'), 'utf8');
// The shell names what frames every tab (the width switch's Viewport), the pages the rest.
const pages = [
  'reference/App.svelte',
  ...fs.readdirSync('reference/pages').map((name) => path.join('reference/pages', name)),
]
  .map((file) => fs.readFileSync(file, 'utf8'))
  .join('\n');
for (const area of fs.readdirSync('src/components', { withFileTypes: true })) {
  if (!area.isDirectory()) continue;
  for (const component of fs.readdirSync(path.join('src/components', area.name), { withFileTypes: true })) {
    if (!component.isDirectory()) continue;
    if (!new RegExp(`\\b${component.name}\\b`).test(pages)) {
      problems.push(`src/components/${area.name}/${component.name}: no reference page names it`);
    }
  }
}

// Modifiers are declared beside their base class and only appear on an element that carries
// it, so both sides count the same set. Svelte's scoping hash is not a ds- class.
const css = fs.readFileSync(path.join(out, 'ds.css'), 'utf8');
const defined = new Set([...css.matchAll(/\.(ds-[a-z0-9_-]+)/g)].map((m) => m[1]));
const used = new Set(
  [...page.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter((n) => n.startsWith('ds-')),
);
for (const name of [...defined].filter((n) => !used.has(n)).sort()) {
  problems.push(`.${name} is defined but the reference page never draws it`);
}
for (const name of [...used].filter((n) => !defined.has(n)).sort()) {
  problems.push(`.${name} is used on the reference page but ds.css does not define it`);
}

// The built theme sheets must agree on which tokens exist, or switching themes leaves a var()
// resolving to nothing.
const sheets = fs.readdirSync(out).filter((n) => /^theme-.*\.css$/.test(n)).sort();
const names = sheets.map((n) => new Set([...fs.readFileSync(path.join(out, n), 'utf8').matchAll(/^\s*(--ds-[a-z0-9-]+):/gm)].map((m) => m[1])));
for (let i = 1; i < sheets.length; i++) {
  for (const name of [...names[0], ...names[i]].filter((n) => names[0].has(n) !== names[i].has(n)).sort()) {
    problems.push(`${sheets[i]}: ${name} disagrees with ${sheets[0]}`);
  }
}

// ds.js's exports are what a consumer's page script imports: the demos' mount and the key map.
const ds = fs.readFileSync(path.join(out, 'ds.js'), 'utf8');
const exported = ds.match(/^export \{([^}]*)\};$/m)?.[1].split(',').map((e) => e.trim().split(/\s+as\s+/).pop()) ?? [];
for (const name of ['keys', 'mountDemos']) {
  if (!exported.includes(name)) problems.push(`ds.js does not export ${name}`);
}

// The render path end to end: the reading example's page carries its sections, their styles,
// the theme and the faces, and its parts the same sections.
const rendered = fs.readFileSync(path.join(out, 'render', 'index.html'), 'utf8');
for (const needle of ['<section id="code"', 'data-ds-open="history"', 'data-ds-entry="words"', '.ds-section', '--ds-ok:', '@font-face', '<title>Explainer kit</title>', '<link rel="icon" href="data:," />']) {
  if (!rendered.includes(needle)) problems.push(`ds render: the reading example lacks ${needle}`);
}
const parts = JSON.parse(fs.readFileSync(path.join(out, 'render', 'parts.json'), 'utf8'));
if (parts.pages.map((p) => p.id).join() !== 'overview,code') problems.push('ds render: parts.json lacks the pages');

// The story specimen standalone: every layout, its media copied beside it, the viewer wired.
const story = fs.readFileSync(path.join(out, 'story', 'index.html'), 'utf8');
for (const needle of ['<link rel="icon" href="/icon.svg" />', '<meta name="description" content="A specimen" />', 'class="ds-log', 'data-ds-gallery="bracket"', 'data-ds-gallery="story"', 'data-ds-gallery-view', 'class="ds-drawing', 'ds-comic-row__box', 'data-ds-tree']) {
  if (!story.includes(needle)) problems.push(`ds render story: the specimen lacks ${needle}`);
}
const linked = fs.readFileSync(path.join(out, 'linked', 'index.html'), 'utf8');
if (!linked.includes('<html lang="ru"') || !linked.includes('src="panels/cover.svg"') || fs.existsSync(path.join(out, 'linked', 'assets'))) {
  problems.push('ds render story --linked --lang: srcs not kept as written, or the language lost');
}
if (!fs.existsSync(path.join(out, 'based', 'assets'))) problems.push('ds render story --base: no media copied from the base');
for (const [, src] of story.matchAll(/src="(assets\/[^"]+)"/g)) {
  if (!fs.existsSync(path.join(out, 'story', src))) problems.push(`ds render story: ${src} was not copied`);
}

// The console specimen: its regions marked for refresh.js, its form a plain POST.
const consolePage = fs.readFileSync(path.join(out, 'console', 'index.html'), 'utf8');
for (const needle of ['data-ds-refresh="readouts" data-ds-every="5"', 'method="post" action="/knobs"', '<title>Pump house</title>']) {
  if (!consolePage.includes(needle)) problems.push(`ds render console: the specimen lacks ${needle}`);
}

for (const problem of problems) console.error(problem);
process.exit(problems.length ? 1 : 0);
JS

# The consumer lint's rules, each one tripped once.
mkdir -p "$OUT/lint/src"
printf '<p class="ds-tag">x</p>\n<style></style>\n' >"$OUT/lint/src/a.svelte"
printf 'el.style.setProperty("--ds-gap", "1rem")\n' >"$OUT/lint/src/b.js"
printf 'p{}\n' >"$OUT/lint/src/c.css"
report="$(cd "$OUT/lint" && node "$OLDPWD/bin/ds.js" lint src 2>&1 || true)"
[ "$(grep -c '' <<<"$report")" = 5 ] && grep -q '^src/a.svelte:1: writes a ds- class' <<<"$report" &&
  grep -q '^src/a.svelte:2: <style>' <<<"$report" && grep -q '^src/b.js:1: --ds- property' <<<"$report" &&
  grep -q '^src/c.css: a stylesheet' <<<"$report" || {
  echo "ds lint self-test: expected four problems, got:" >&2
  echo "$report" >&2
  exit 1
}

echo "themes valid, ports match, source typed and clean, reference complete, render path and story proven"
