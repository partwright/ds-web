#!/usr/bin/env node
// The CLI. Subcommands are a closed set; files go in and come out synchronously.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse as parseToml } from 'smol-toml';
import { lint, lintSheets } from '../src/lint/consumer.js';
import { LAYOUTS } from '../src/story/model.js';
import { THEMES_DIR, ThemeError, themes, writeThemes } from '../src/tokens/build.js';
import { DEFAULT_PACKAGE, writeKotlin } from '../src/tokens/kotlin.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const USAGE = `usage:
  ds tokens [--themes DIR] [--out DIR]      validate every theme, with DIR's beside the package's;
                                            with --out, write theme-*.css
  ds tokens --kotlin --out DIR              [--themes DIR] [--package NAME] the themes as Kotlin:
                                            Tokens.kt, a file per theme, Themes.kt
  ds build --out DIR                        ds.css, ds.js, theme-*.css and reference/ into DIR
  ds render <template> <doc> --out DIR      [--parts FILE] [--theme NAME] [--fragment]
                                            [--favicon FILE|URL] [--description TEXT] [--lang CODE]
                                            [--inline-fonts] [-- ARGS...]
                                            ARGS reach a .js document as globalThis.dsArgs
  ds render story <light> <dark> --moods    two moods on one page, each shown by its side
  ds render story ... [--base DIR] [--linked]  media srcs read under DIR, or kept as written
            templates: reading, reading-parts, story, chrome, index, door, shelf
  ds lint <dir>...                          the consumer rule over each directory
  ds layouts                                the story layouts as JSON`;

// Flags that take no value, so the word after one stays positional.
const SWITCHES = Object.freeze(['fragment', 'moods', 'linked', 'inline-fonts', 'kotlin']);

/**
 * Everything after a bare `--` is the document's, untouched.
 * @param {string[]} argv
 * @returns {{ positional: string[], flags: Record<string, string | true>, rest: string[] }}
 */
function parseArgs(argv) {
  /** @type {string[]} */
  const positional = [];
  /** @type {Record<string, string | true>} */
  const flags = {};
  const cut = argv.indexOf('--');
  const rest = cut < 0 ? [] : argv.slice(cut + 1);
  if (cut >= 0) argv = argv.slice(0, cut);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const name = arg.slice(2);
    const next = argv[i + 1];
    if (!SWITCHES.includes(name) && next !== undefined && !next.startsWith('--')) {
      flags[name] = next;
      i++;
    } else {
      flags[name] = true;
    }
  }
  return { positional, flags, rest };
}

/**
 * @param {Record<string, string | true>} flags
 * @param {string} name
 * @returns {string}
 */
function need(flags, name) {
  const value = flags[name];
  if (typeof value !== 'string') throw new UsageError(`--${name} DIR is required`);
  return value;
}

class UsageError extends Error {}

/** @param {Record<string, string | true>} flags */
function tokens(flags) {
  const built = themes(typeof flags.themes === 'string' ? [THEMES_DIR, path.resolve(flags.themes)] : undefined);
  if (flags.kotlin) {
    const pkg = typeof flags.package === 'string' ? flags.package : DEFAULT_PACKAGE;
    for (const file of writeKotlin(need(flags, 'out'), built, pkg)) console.log(`  ${file}`);
  } else if (typeof flags.out === 'string') {
    for (const file of writeThemes(flags.out, built)) console.log(`  ${file}`);
  } else {
    console.log(`${built.length} theme(s) valid: ${built.map((t) => t.meta.name).join(', ')}`);
  }
}

/**
 * The Vite builds, then the renderer they produced. Imported lazily: `ds lint` on a consumer's
 * machine must not need Vite loaded.
 */
async function buildRenderer() {
  const { build } = await import('vite');
  const dist = path.join(ROOT, 'dist');
  for (const name of ['ds.css', 'ds.js', 'ssr']) fs.rmSync(path.join(dist, name), { recursive: true, force: true });
  for (const config of ['vite.config.js', 'vite.ssr.config.js']) {
    await build({ root: ROOT, configFile: path.join(ROOT, config), logLevel: 'warn' });
  }
  return renderer();
}

/** @returns {Promise<typeof import('../src/render/ssr.js')>} */
function renderer() {
  const file = path.join(ROOT, 'dist', 'ssr', 'render.js');
  if (!fs.existsSync(file)) {
    throw new UsageError(`${file} is missing: run \`npm run build:ssr\` in ${ROOT}`);
  }
  return import(pathToFileURL(file).href);
}

/** @param {Record<string, string | true>} flags */
async function buildAll(flags) {
  const out = path.resolve(need(flags, 'out'));
  const { renderReference } = await buildRenderer();
  fs.mkdirSync(path.join(out, 'reference'), { recursive: true });
  const written = writeThemes(out);
  for (const name of ['ds.css', 'ds.js']) {
    const target = path.join(out, name);
    fs.copyFileSync(path.join(ROOT, 'dist', name), target);
    written.push(target);
  }
  const page = path.join(out, 'reference', 'index.html');
  fs.writeFileSync(page, renderReference());
  written.push(page);
  for (const file of written.sort()) console.log(`  ${file}`);
}

/**
 * A document for `ds render`: a module's default export, or a TOML or JSON file. A module reads
 * the arguments after `--` from `globalThis.dsArgs`, set before it loads.
 * @param {string} file
 * @param {string[]} args
 * @returns {Promise<unknown>}
 */
async function loadDoc(file, args) {
  const resolved = path.resolve(file);
  switch (path.extname(resolved)) {
    case '.js':
    case '.mjs':
      /** @type {{ dsArgs?: string[] }} */ (globalThis).dsArgs = args;
      return (await import(pathToFileURL(resolved).href)).default;
    case '.json':
      return JSON.parse(fs.readFileSync(resolved, 'utf8'));
    case '.toml':
      return parseToml(fs.readFileSync(resolved, 'utf8'));
    default:
      throw new UsageError(`${file}: a document is a .js module, a .json or a .toml file`);
  }
}

// A src that already names a place: a URL with a scheme, a root path, an in-page anchor.
const PLACED = /^(?:[a-z][a-z0-9+.-]*:|\/|#)/i;
// The name an edge cache can keep forever: it changes whenever the file does.
const HASH_LENGTH = 12;

/**
 * The file readers a story document needs, its media under `base`: a src is copied under
 * `<out>/assets/` with a content hash in its name, and the page asks for that, or with `linked`
 * kept as written for a caller that serves the files itself; a `.svg` whose layers wear
 * `ds-drawing__` classes is inlined; a tree sample is read as text.
 * @param {string} base the media's folder, the document's unless `--base` names another
 * @param {string} out
 * @param {boolean} linked
 * @returns {Pick<import('../src/types.js').StoryOptions, 'asset' | 'svg' | 'sample'>}
 */
function besides(base, out, linked) {
  /** @type {Map<string, string>} */
  const copies = new Map();
  /** @param {string} src */
  const asset = (src) => {
    if (linked || PLACED.test(src)) return src;
    const [file, fragment = ''] = src.split('#');
    let url = copies.get(file);
    if (!url) {
      const from = path.join(base, file);
      const data = fs.readFileSync(from);
      const ext = path.extname(file);
      const name = `${path.basename(file, ext)}.${crypto.createHash('sha256').update(data).digest('hex').slice(0, HASH_LENGTH)}${ext}`;
      fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
      fs.writeFileSync(path.join(out, 'assets', name), data);
      url = `assets/${name}`;
      copies.set(file, url);
    }
    return fragment ? `${url}#${fragment}` : url;
  };
  /** @param {string} src */
  const svg = (src) => {
    const markup = fs.readFileSync(path.join(base, src), 'utf8');
    return markup.includes('ds-drawing__') ? markup : null;
  };
  /** @param {string} src */
  const sample = (src) => fs.readFileSync(path.join(base, src), 'utf8');
  return { asset, svg, sample };
}

/**
 * The tab's icon: a file becomes a `data:` URL, so the page stays one file; anything else is a URL.
 * @param {string | true | undefined} flag
 */
function favicon(flag) {
  if (typeof flag !== 'string') return undefined;
  if (!fs.existsSync(flag)) return flag;
  const types = /** @type {Record<string, string>} */ ({ '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' });
  const type = types[path.extname(flag).toLowerCase()];
  if (!type) throw new UsageError(`--favicon: ${flag} is not an .svg, .png or .ico`);
  return `data:${type};base64,${fs.readFileSync(flag).toString('base64')}`;
}

/** @param {string} file */
const isFile = (file) => ['.toml', '.json'].includes(path.extname(file));

/**
 * Both outputs are built before either is written, so a failure leaves neither half-done.
 * @param {string[]} positional
 * @param {Record<string, string | true>} flags
 * @param {string[]} rest
 */
async function renderPage(positional, flags, rest) {
  const [, template, docFile, darkFile] = positional;
  if (!template || !docFile) throw new UsageError('ds render <template> <doc> --out DIR');
  const out = path.resolve(need(flags, 'out'));
  if (flags.parts === true) throw new UsageError('--parts FILE');
  const { render, renderParts } = await renderer();
  const doc = await loadDoc(docFile, rest);
  /** @type {import('../src/types.js').StoryOptions} */
  let story = {};
  if (template === 'story') {
    if (flags.base === true) throw new UsageError('--base DIR');
    const base = (/** @type {string} */ file) => path.resolve(typeof flags.base === 'string' ? flags.base : path.dirname(path.resolve(file)));
    const files = (/** @type {string} */ file) => (isFile(file) ? besides(base(file), out, flags.linked === true) : {});
    if (flags.moods === true) {
      if (!darkFile) throw new UsageError('ds render story <light> <dark> --moods --out DIR');
      story.moods = [
        { scheme: 'light', doc, ...files(docFile) },
        { scheme: 'dark', doc: await loadDoc(darkFile, rest), ...files(darkFile) },
      ];
    } else story = files(docFile);
  }
  const result = render(template, doc, {
    ...story,
    theme: typeof flags.theme === 'string' ? flags.theme : undefined,
    fragment: flags.fragment === true || undefined,
    favicon: favicon(flags.favicon),
    description: typeof flags.description === 'string' ? flags.description : undefined,
    lang: typeof flags.lang === 'string' ? flags.lang : undefined,
    inlineFonts: flags['inline-fonts'] === true || undefined,
  });
  const parts = typeof flags.parts === 'string' ? JSON.stringify(renderParts(template, doc)) : null;
  fs.mkdirSync(out, { recursive: true });
  const page = path.join(out, 'index.html');
  fs.writeFileSync(page, result.html);
  console.log(`  ${page} (${Math.round(Buffer.byteLength(result.html) / 1024)} KB)`);
  if (parts !== null && typeof flags.parts === 'string') {
    const file = path.resolve(flags.parts);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, parts);
    console.log(`  ${file}`);
  }
}

/** @param {string[]} dirs */
async function lintDirs(dirs) {
  if (dirs.length === 0) throw new UsageError('ds lint <dir>...');
  const config = path.resolve('ds.toml');
  /** @type {string[]} */
  let allow = [];
  /** @type {string | undefined} */
  let demos;
  if (fs.existsSync(config)) {
    const parsed = /** @type {{ allow?: unknown, demos?: unknown }} */ (parseToml(fs.readFileSync(config, 'utf8')));
    parsed.allow ??= [];
    if (!Array.isArray(parsed.allow) || !parsed.allow.every((p) => typeof p === 'string')) {
      throw new UsageError('ds.toml: `allow` is a list of stylesheet paths');
    }
    if (parsed.demos !== undefined && typeof parsed.demos !== 'string') {
      throw new UsageError('ds.toml: `demos` is the path of the demo script');
    }
    allow = parsed.allow;
    demos = parsed.demos;
  }
  const problems = [...lint(dirs, { allow, demos }), ...(await lintSheets({ allow }))];
  for (const problem of problems) console.error(problem);
  if (problems.length) {
    console.error(`${problems.length} problem(s)`);
    return 1;
  }
  console.log(`clean: ${dirs.join(', ')}`);
  return 0;
}

async function main() {
  const { positional, flags, rest } = parseArgs(process.argv.slice(2));
  switch (positional[0]) {
    case 'tokens':
      tokens(flags);
      return 0;
    case 'build':
      await buildAll(flags);
      return 0;
    case 'render':
      await renderPage(positional, flags, rest);
      return 0;
    case 'lint':
      return lintDirs(positional.slice(1));
    case 'layouts':
      console.log(JSON.stringify(LAYOUTS));
      return 0;
    default:
      throw new UsageError(USAGE);
  }
}

main().then(
  (code) => process.exit(code),
  (error) => {
    // A content error or an invalid story comes from the renderer's bundled copy or a
    // definition's own import, so it is known by its name; its message lists the problems.
    if (error instanceof UsageError || error instanceof ThemeError || ['ContentError', 'InvalidDocument'].includes(error?.name)) {
      console.error(error.message);
      process.exit(error instanceof UsageError ? 2 : 1);
    }
    throw error;
  },
);
