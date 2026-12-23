// The reading pipeline, case for case from explainer-kit's tests/test_kit.py and the excerpt,
// figure, live and fence cases of test_features.py, against examples/reading and small
// explainers written to a temporary directory.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { render } from 'svelte/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { codeIndex, lines as codeLines, resolve, splitLines } from '../src/highlight/code.js';
import { KOTLIN } from '../src/highlight/kotlin.js';
import { PYTHON } from '../src/highlight/python.js';
import { guides } from '../src/components/reading/Tree/guides.js';
import { ContentError } from '../src/markdown/errors.js';
import { demoNames, FIGURE_TYPES, loadPages, Pipeline } from '../src/markdown/pipeline.js';
import { define } from '../src/markdown/define.js';
import { rows as treeRowsOf, treeRows } from '../src/markdown/tree.js';
import { TEMPLATES } from '../src/templates/index.js';
import { pageScript } from '../src/templates/Reading/render.js';
import ReadingSection from '../src/templates/Reading/ReadingSection.svelte';
import example from '../examples/reading/explainer.js';

/** @typedef {import('../src/types.js').Explainer} Explainer */

const SVG = (/** @type {string} */ inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">${inner}</svg>`;

/** @type {string} */
let tmp;
beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-reading-'));
});
afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

/**
 * An explainer of the given pages, written under `root`.
 * @param {Record<string, string>} pages
 * @param {Partial<Explainer>} [more]
 * @param {string} [root]
 * @returns {Explainer}
 */
function explainer(pages, more = {}, root = tmp) {
  const content = path.join(root, 'content');
  fs.mkdirSync(content, { recursive: true });
  for (const [id, body] of Object.entries(pages)) fs.writeFileSync(path.join(content, `${id}.md`), body);
  return { title: 'T', content, pages: Object.keys(pages), ...more };
}

/**
 * One page as the template draws it, Svelte's comments and scoping hashes left out.
 * @param {Explainer} ex
 * @param {string} [id]
 */
function page(ex, id = 'overview') {
  const parsed = new Pipeline(ex).parse();
  const found = /** @type {import('../src/types.js').ReadingPage} */ (parsed.find((p) => p.id === id));
  return clean(render(ReadingSection, { props: { page: found } }).body);
}

/** @param {string} html */
const clean = (html) =>
  html
    .replace(/<!--.*?-->/g, '')
    .replace(/ class="svelte-\w+"/g, '')
    .replace(/ svelte-\w+/g, '');

/**
 * The parsed pages, for assertions on the tree rather than its markup.
 * @param {Explainer} ex
 */
const parse = (ex) => new Pipeline(ex).parse();

/**
 * @param {string} cwd
 * @param {...string} args
 */
function git(cwd, ...args) {
  const run = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (run.status) throw new Error(run.stderr);
}

/**
 * The standalone page through the template, the built ds.js stood in for.
 * @param {Explainer} ex
 */
function standalone(ex) {
  const reading = TEMPLATES.reading;
  const options = reading.defaults?.(ex) ?? {};
  const { head, body } = render(reading.component, { props: reading.props(ex, options) });
  return { head, body: clean(body), script: pageScript(reading.script?.(ex) ?? '', '/* ds.js */'), options };
}

// --- pages and markers -----------------------------------------------------

describe('pages and markers', () => {
  it('builds the example as one file', () => {
    const { head, body, script } = standalone(example);
    const refs = [...(head + body).matchAll(/(?<![\w-])(?:src|href)="([^"#][^"]*)"/g)].map((m) => m[1]);
    expect(refs.filter((r) => !r.startsWith('data:'))).toEqual([]);
    expect(script).toMatch(/^import \{ mountDemos \} from 'data:text\/javascript;base64,/);
  });

  it('never lets a marker join a paragraph', () => {
    const demos = path.join(tmp, 'demos.js');
    fs.writeFileSync(demos, "export const DEMOS = {\n  'counter': counter,\n};\n");
    const [overview] = parse(explainer({ overview: '## O\n\nText\n::demo counter::\nmore text\n' }, { demos }));
    expect(overview.blocks.map((b) => b.type)).toEqual(['paragraph', 'demo', 'paragraph']);
    expect(page(explainer({ overview: '## O\n\nText\n::demo counter::\n' }, { demos }))).toContain('data-demo="counter"');
  });

  it('rules a demo when the marker asks, and refuses any other flag', () => {
    const demos = path.join(tmp, 'demos.js');
    fs.writeFileSync(demos, "export const DEMOS = {\n  'counter': counter,\n};\n");
    const [overview] = parse(explainer({ overview: '## O\n\n::demo counter ruled::\n\n::demo counter::\n' }, { demos }));
    expect(overview.blocks).toEqual([
      { type: 'demo', name: 'counter', ruled: true },
      { type: 'demo', name: 'counter', ruled: false },
    ]);
    expect(page(explainer({ overview: '## O\n\n::demo counter ruled::\n' }, { demos }))).toMatch(/class="ds-demo ds-demo--ruled[^"]*" data-demo="counter"/);
    for (const line of ['::demo counter boxed::', '::minutes ruled::', '::more other ruled::']) {
      expect(() => parse(explainer({ overview: `## O\n\n${line}\n`, other: '## Other\n' }, { demos }))).toThrow(ContentError);
    }
  });

  it.each(['::demo nope::', '::more nowhere::', '::tree nope::', '::diagram nope::', '::typo::'])(
    'fails on an unknown marker: %s',
    (line) => {
      const ex = explainer({ overview: `## O\n\n${line}\n` });
      expect(() => parse(ex)).toThrow(ContentError);
      expect(() => parse(ex)).toThrow(line.split(' ').pop()?.replaceAll(':', ''));
    },
  );

  it('counts the page as read for ::minutes::', () => {
    const prose = Array(250).fill('word').join(' ');
    const ex = explainer(
      {
        overview: `## O\n\n::minutes::\n\n${prose} [and more](#term:x) \`code\`\n\n::more other::\n`,
        other: '## Other\n\n::minutes::\n\nShort.\n',
      },
      { terms: { x: 'd' }, words: { minutes: '{n} мин' }, wordsPerMinute: 200 },
    );
    expect(page(ex)).toContain('2 мин');
    expect(page(ex, 'other')).toContain('1 мин');
  });

  it('fails a stray ::col::', () => {
    expect(() => parse(explainer({ overview: '## O\n\n::col::\n' }))).toThrow('::col::');
  });

  it('fails a page file not listed', () => {
    const ex = explainer({ overview: '## O\n' });
    fs.writeFileSync(path.join(/** @type {string} */ (ex.content), 'extra.md'), '## E\n');
    expect(() => loadPages(define(ex))).toThrow('extra');
  });

  it('fails a listed page without a file', () => {
    const ex = { ...explainer({ overview: '## O\n' }), pages: ['overview', 'gone'] };
    expect(() => loadPages(define(ex))).toThrow('gone');
  });

  it('splits cols into halves', () => {
    const [overview] = parse(explainer({ overview: '## O\n\n::cols::\nleft\n::col::\nright\n::end::\n' }));
    expect(overview.blocks).toEqual([
      {
        type: 'cols',
        columns: [[{ type: 'paragraph', html: 'left' }], [{ type: 'paragraph', html: 'right' }]],
      },
    ]);
    expect(page(explainer({ overview: '## O\n\n::cols::\nleft\n::col::\nright\n::end::\n' }))).toContain(
      '<div class="ds-cols__col"><p>left</p></div><div class="ds-cols__col"><p>right</p></div>',
    );
  });

  it('lets adjacent more-links share a row', () => {
    const html = page(explainer({ overview: '## O\n\n::more a::\n::more b::\n', a: '## A\n', b: '## B\n' }));
    expect(html.match(/class="ds-more-links"/g)).toHaveLength(1);
    expect(html).toContain('href="#a"');
    expect(html).toContain('href="#b"');
  });

  it('numbers only the overview', () => {
    const ex = explainer({ overview: '## O\n', other: '## X\n' });
    expect(page(ex)).toContain('ds-section--overview');
    expect(page(ex, 'other')).not.toContain('ds-section--overview');
  });

  it('hands a custom marker its argument, and parses the Markdown it returns', () => {
    const ex = explainer({ overview: '## O\n\n::shout hi::\n' }, { markers: { shout: (arg) => `**${arg}**` } });
    expect(page(ex)).toContain('<p><strong>hi</strong></p>');
  });

  it('draws a component a custom marker names', () => {
    const ex = explainer(
      { overview: '## O\n\n::spec::\n' },
      { markers: { spec: () => ({ component: 'Spec', props: { rows: [['Words', '1 234']] } }) } },
    );
    expect(page(ex)).toContain('<dt>Words</dt>');
    const bad = explainer({ overview: '## O\n\n::x::\n' }, { markers: { x: () => ({ component: 'Nope', props: {} }) } });
    expect(() => parse(bad)).toThrow('not Markdown or a known component');
  });

  it('refuses a custom marker shadowing the kit\'s', () => {
    expect(() => parse(explainer({ overview: '## O\n' }, { markers: { demo: () => '' } }))).toThrow('demo');
  });

  it('labels table cells with their header', () => {
    const body = '## O\n\n| What | Where |\n|---|---|\n| a | b |\n';
    expect(page(explainer({ overview: body }))).toContain('<td data-label="Where">b</td>');
    expect(page(explainer({ overview: body }))).toContain('class="ds-table ds-table--labels ds-table--pair"');
    expect(page(explainer({ overview: body }, { tables: 'all' }))).toContain('class="ds-table ds-table--pair"');
  });

  it('reads demo names from the script', () => {
    const js = "export const DEMOS = {\n  'next-token': a,\n  plain: b,\n};\n";
    expect([...demoNames(js)].sort()).toEqual(['next-token', 'plain']);
    expect(() => demoNames('const demos = {};')).toThrow('DEMOS');
  });

  it('keeps a marker inside a fence as text', () => {
    const [overview] = parse(explainer({ overview: '## O\n\n```\n::typo::\n```\n' }));
    expect(overview.blocks[0]).toMatchObject({ type: 'code', tokens: '::typo::' });
  });

  it('sets the overview\'s first paragraph as its lede when asked', () => {
    const [overview] = parse(explainer({ overview: '## O\n\nFirst.\n\nSecond.\n' }, { overviewLede: true }));
    expect(overview.lede).toBe('First.');
    expect(overview.blocks).toEqual([{ type: 'paragraph', html: 'Second.' }]);
  });
});

// --- files -----------------------------------------------------------------

describe('files', () => {
  it('opens a file a chip names', () => {
    const data = path.join(tmp, 'a.csv');
    fs.writeFileSync(data, 'x,y\n1,2\n');
    const ex = explainer({ overview: '## O\n\nSee `a.csv` and `b.csv`.\n' }, { files: { 'a.csv': data } });
    const html = page(ex);
    expect(html).toContain('data-ds-open="a.csv"');
    expect(html).toContain('<code>b.csv</code>');
    const [overview] = parse(ex);
    expect(overview.entries).toEqual([
      { key: 'a.csv', title: 'a.csv', body: { kind: 'table', head: ['x', 'y'], rows: [['1', '2']] } },
    ]);
  });

  it('puts the demos\' sheet after ds.css, on the page and in the parts', () => {
    const sheet = path.join(tmp, 'demo.css');
    fs.writeFileSync(sheet, '.board { inline-size: 100%; }\n');
    const ex = explainer({ overview: '## O\n' }, { demoStyles: sheet });
    expect(TEMPLATES.reading.css?.(ex, '/* ds.css */')).toBe('/* ds.css */\n.board { inline-size: 100%; }\n');
    const parts = /** @type {import('../src/types.js').ReadingParts} */ (TEMPLATES.reading.parts?.(ex, { css: '/* ds.css */', js: '' }));
    expect(parts.css).toBe('/* ds.css */\n.board { inline-size: 100%; }\n');
    expect(TEMPLATES['reading-parts'].css?.(parts, '/* host */')).toBe(parts.css);
  });

  it('fails a missing demo sheet', () => {
    expect(() => parse(explainer({ overview: '## O\n' }, { demoStyles: path.join(tmp, 'none.css') }))).toThrow('demoStyles');
  });

  it('fails a missing file', () => {
    expect(() => parse(explainer({ overview: '## O\n' }, { files: { x: path.join(tmp, 'x') } }))).toThrow('x');
  });

  it('embeds nothing without links', () => {
    const ex = explainer({ overview: '## O\n' });
    const parts = /** @type {import('../src/types.js').ReadingParts} */ (
      TEMPLATES.reading.parts?.(ex, { css: '', js: '' })
    );
    expect(parts.data).toEqual({});
    expect(parse(ex)[0].entries).toEqual([]);
  });
});

// --- tree ------------------------------------------------------------------

describe('tree', () => {
  const ex = define(example);

  it('lays rows out with guides', () => {
    const rows = treeRowsOf(ex.trees.run, ex.files);
    expect(rows.slice(0, 2).map((r) => r.name)).toEqual(['run/', 'manifest.json']);
    // logs/ is run/'s last child, so its children's first guide is blank.
    const logs = rows.findIndex((r) => r.name === 'build.log');
    expect(guides(rows, logs)).toEqual(['none', 'tee']);
    expect(guides(rows, 1)).toEqual(['tee']);
  });

  it('previews rows and opens read rows', () => {
    const { rows, read } = treeRows('run', ex.trees.run, ex.files, 'here', 22, (href) => href);
    expect([...read].sort()).toEqual(['areas.csv', 'manifest.json']);
    expect(rows.filter((r) => r.sample)).toHaveLength(4);
    expect(rows.find((r) => r.default)?.name).toBe('manifest.json');
    // The CSV preview cuts its long cell.
    const csv = rows.find((r) => r.name === 'areas.csv')?.sample;
    expect(JSON.stringify(csv)).toContain('radius one and a rath…');
  });

  it.each([
    ['name = "a"\ndepth = 0\ncolour = "red"', 'unknown keys'],
    ['name = "a"\ndepth = 0\nsample = "missing.csv"', 'no sample'],
    ['name = "a"\ndepth = 0\nsample = "s.txt"\nread = "nope"', 'not in files'],
    ['name = "a"\ndepth = 0\ndefault = true', 'need a sample'],
  ])('fails a bad row: %s', (row, error) => {
    fs.writeFileSync(path.join(tmp, 's.txt'), 'x');
    const toml = path.join(tmp, 'tree.toml');
    fs.writeFileSync(toml, `[[row]]\n${row}\n`);
    expect(() => treeRowsOf(toml, {})).toThrow(error);
  });
});

// --- code links ------------------------------------------------------------

describe('code links', () => {
  it('links Python names defined once', () => {
    fs.writeFileSync(path.join(tmp, 'a.py'), 'X = 1\n\ndef f():\n    def inner(): ...\n\nclass C: ...\n');
    fs.writeFileSync(path.join(tmp, 'b.py'), 'def C(): ...\n');
    const links = resolve(codeIndex(PYTHON, [tmp], tmp));
    expect(Object.fromEntries([...links].map(([name, d]) => [name, [d.path, d.line]]))).toEqual({
      X: ['a.py', 1],
      f: ['a.py', 3],
    });
  });

  it('finds Python definitions as ast does, not in strings or blocks', () => {
    const source = [
      '"""def fake(): pass"""',
      'import os',
      '@decorated',
      'def g(x=(1,',
      '        2)):',
      '    y = 1',
      'async def h(): ...',
      'a = b = 2',
      'c, d = 1, 2',
      'e: int',
      'x.y = 3',
      'if True:',
      '    hidden = 1',
      's = """',
      'z = 1',
      '"""',
    ].join('\n');
    expect([...PYTHON.definitions(source)]).toEqual([
      ['g', 4],
      ['h', 7],
      ['a', 8],
      ['b', 8],
      ['e', 10],
      ['s', 14],
    ]);
  });

  it('links only bare names in a Python snippet', () => {
    const code = /** @type {import('../src/types.js').ReadingPage} */ (parse(example).find((p) => p.id === 'code'));
    const html = JSON.stringify(code.blocks);
    expect(html).toMatch(/data-ds-line=\\"11\\">Square<\/a>/);
    expect(html).toMatch(/data-ds-line=\\"18\\">scaled<\/a>/);
    // A method after a dot, and a keyword argument, stay text.
    expect(html).not.toContain('>area</a>');
    expect(html).not.toContain('>side</a>');
  });

  const kotlin = `package a
/* outer /* inner class Fake */ still */
@Serializable
data class Point(val x: Int, val y: Int) {
    fun norm(): Int = x * x
    companion object { fun of() = Point(1, 2) }
    class Nested
}
object Registry : Base()
fun interface Gate { fun pass(): Boolean }
fun <T> List<T>.second(): T = this[1]
val String.shout get() = uppercase()
private const val NAME = "class Wrong \${Point::class.simpleName + "}"} x"
typealias Pts = List<Point>
fun main() { val local = object : Runnable { override fun run() {} } }
val raw = """class Z """
`;

  it('finds Kotlin declarations, not members or strings', () => {
    expect([...KOTLIN.definitions(kotlin)]).toEqual([
      ['Point', 4],
      ['Nested', 7],
      ['Registry', 9],
      ['Gate', 10],
      ['second', 11],
      ['shout', 12],
      ['NAME', 13],
      ['Pts', 14],
      ['main', 15],
      ['raw', 16],
    ]);
  });

  it('drops a Kotlin name defined twice', () => {
    fs.writeFileSync(path.join(tmp, 'A.kt'), 'class Shared\nfun one() = 1\n');
    fs.writeFileSync(path.join(tmp, 'B.kt'), 'object Shared\n');
    expect([...resolve(codeIndex(KOTLIN, [tmp], tmp)).keys()]).toEqual(['one']);
  });

  it('keeps Kotlin members and named arguments plain', () => {
    const kinds = Object.fromEntries([...KOTLIN.tokens('Circle(radius = 1.0).area()')].map((t) => [t.text, t.kind]));
    expect(kinds.Circle).toBe('ident');
    expect(kinds.radius).toBe('plain');
    expect(kinds.area).toBe('plain');
  });

  /**
   * @param {string} snippet
   * @param {string[] | null} external
   */
  const strict = (snippet, external) => {
    const src = path.join(tmp, 'src');
    fs.mkdirSync(src);
    fs.writeFileSync(path.join(src, 'Gate.kt'), 'class Gate\n');
    return explainer({ overview: `## O\n\n\`\`\`kotlin\n${snippet}\n\`\`\`\n` }, { code: [codeIndex(KOTLIN, [src], tmp)], external });
  };

  it('fails an unlinked capitalised name when external is set', () => {
    expect(() => parse(strict('Gate(Renamed(File(x)))', ['File']))).toThrow('overview: snippet names ["Renamed"]');
  });

  it.each([[null], [['Renamed']]])('passes an unlinked name that is external: %j', (external) => {
    expect(page(strict('Gate(Renamed())', external))).toContain('>Gate</a>');
  });

  it('opens a snippet\'s sources in the dialog', () => {
    const keys = parse(example).flatMap((p) => p.entries.map((e) => e.key));
    expect(keys).toContain('src/python/shapes.py');
    expect(keys).toContain('src/kotlin/Shapes.kt');
    expect(page(example, 'code')).toContain('data-n="18"');
  });

  it('cuts highlighted HTML at newlines, reopening spans', () => {
    expect(splitLines('<span class="k">a\nb</span>\nc')).toEqual(['<span class="k">a</span>', '<span class="k">b</span>', 'c']);
    expect(codeLines([{ kind: 'comment', text: '# a\n# b' }])).toEqual([
      '<span class="ds-hl--comment"># a</span>',
      '<span class="ds-hl--comment"># b</span>',
    ]);
  });
});

// --- diagrams --------------------------------------------------------------

describe('diagrams', () => {
  /**
   * @param {string} body
   * @param {string} [caption]
   */
  const diagram = (body, caption = '') => {
    const file = path.join(tmp, 'd.svg');
    fs.writeFileSync(file, body);
    return explainer({ overview: '## O\n\n::diagram d::\n' }, { diagrams: { d: { file, caption } } });
  };

  it('inlines with prefixed ids and the system\'s classes', () => {
    const html = page(diagram(SVG('<marker id="arrow"/><path class="d-edge d-edge--soft" marker-end="url(#arrow)"/>'), 'Caption'));
    expect(html).toContain('id="d-arrow"');
    expect(html).toContain('url(#d-arrow)');
    expect(html).toContain('class="ds-diagram__edge ds-diagram__edge--soft"');
    expect(html).toContain('max-width: 200px; min-width: 150px;');
    expect(html).toContain('Caption</figcaption>');
  });

  it.each([
    ['<rect fill="#ff0000"/>', 'ink comes from classes'],
    ['<rect style="fill: red"/>', 'classes only'],
    ['<script>alert(1)</script>', 'refused'],
    ['<image href="x.png"/>', 'refused'],
    ['<a href="https://example.com"/>', 'outside the file'],
  ])('fails what would not theme: %s', (inner, error) => {
    expect(() => parse(diagram(SVG(inner)))).toThrow(error);
  });

  it('fails without a viewBox', () => {
    expect(() => parse(diagram('<svg xmlns="http://www.w3.org/2000/svg" width="10"/>'))).toThrow('viewBox');
  });

  it('fails a missing file', () => {
    const ex = explainer({ overview: '## O\n\n::diagram d::\n' }, { diagrams: { d: { file: path.join(tmp, 'gone.svg') } } });
    expect(() => parse(ex)).toThrow('no such file');
  });

  it('fails a file that is not XML', () => {
    expect(() => parse(diagram('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><g></svg>'))).toThrow('not well-formed');
  });
});

// --- outputs ---------------------------------------------------------------

describe('outputs', () => {
  const parts = /** @type {import('../src/types.js').ReadingParts} */ (
    TEMPLATES.reading.parts?.(example, { css: '.ds-x{}', js: '/* ds.js */' })
  );

  it('carries every section in parts, without the shell', () => {
    expect(parts.pages.map((p) => p.id)).toEqual(example.pages);
    expect(parts.pages.every((p) => !p.html.includes('<h1'))).toBe(true);
    expect(parts.pages.map((p) => p.html.includes(' hidden'))).toEqual([false, true]);
    expect(parts.js).not.toContain('localStorage');
    expect(parts.js.trimEnd().endsWith('mountDemos(DEMOS);')).toBe(true);
    expect(Object.keys(parts)).toEqual(['title', 'lede', 'shell', 'pages', 'search', 'css', 'js', 'data', 'glossary']);
  });

  it('tabs every page, the first open', () => {
    const { body } = standalone(example);
    expect([...body.matchAll(/data-ds-tab="([\w-]+)"/g)].map((m) => m[1])).toEqual(example.pages);
    expect(body).toMatch(/<section id="overview" class="[^"]*">/);
    expect(body).toMatch(/<section id="code" hidden="" class/);
  });

  it('switches scheme in the explainer\'s words', () => {
    const words = { scheme: 'Тема', schemeAuto: 'Авто', schemeLight: 'Светлая', schemeDark: 'Тёмная' };
    const { body } = standalone({ ...example, words });
    const select = /** @type {RegExpMatchArray} */ (body.match(/<select[^>]*data-ds-scheme-switch[^>]*>(.*?)<\/select>/s));
    expect(body).toMatch(/Тема\s*<select/);
    expect([...select[1].matchAll(/<option value="(\w+)">([^<]+)<\/option>/g)].map((m) => [m[1], m[2]])).toEqual([
      ['auto', 'Авто'],
      ['light', 'Светлая'],
      ['dark', 'Тёмная'],
    ]);
  });

  it('takes theme, language and faces from the definition', () => {
    expect(standalone({ ...example, words: { lang: 'ru' }, typeface: null }).options).toMatchObject({
      theme: 'mono',
      lang: 'ru',
      inlineFonts: false,
    });
  });

  it('escapes </ inside the data element', () => {
    const { body } = standalone({ ...example, data: { x: '</script>' } });
    expect(body).toContain('{"x":"<\\/script>"}');
  });

  it('wraps parts back into a page', () => {
    const wrap = TEMPLATES['reading-parts'];
    const { body } = render(wrap.component, { props: wrap.props(parts, {}) });
    expect(clean(body)).toContain('<section id="code" hidden=""');
    expect(pageScript(wrap.script?.(parts) ?? '', '/* ds.js */')).toMatch(/^import \{ mountDemos \}/);
  });

  it('wraps parts in the site\'s Chrome, its title the parts\' unless the host names one', () => {
    const wrap = TEMPLATES['reading-parts'];
    const chrome = { kind: 'explainer', site: { href: '/', label: 'home' }, neighbours: { up: { href: '/x', label: 'up' } } };
    const html = clean(render(wrap.component, { props: wrap.props({ ...parts, chrome }, {}) }).body);
    expect(html).toContain('class="ds-marks');
    expect(html).toContain('<a href="/">home</a>');
    expect(html).toContain(parts.title);
    expect(html).toContain('<a href="/x" rel="up">up</a>');
    expect(html.indexOf('ds-tabs')).toBeLessThan(html.indexOf('<section id="code"'));
  });

  it('renders the lede as inline Markdown, a code span as code', () => {
    const wrap = TEMPLATES['reading-parts'];
    const lede = 'What a `pty` is, *briefly*.';
    const html = clean(render(wrap.component, { props: wrap.props({ ...parts, lede }, {}) }).body);
    expect(html).not.toContain('`pty`');
    expect(html).toMatch(/What a <code class="ds-code[^"]*">pty<\/code> is, <em>briefly<\/em>\./);
  });
});

// --- terms -----------------------------------------------------------------

describe('terms', () => {
  /** @param {string} body */
  const withTerms = (body) => page(explainer({ overview: `## T\n\n${body}\n` }, { terms: { Token: 'a <piece>' } }));

  it('puts a mark after the link text that opens its card', () => {
    const html = withTerms('Some [tokens](#term:token) here.');
    expect(html).not.toContain('<a ');
    expect(html).toContain('Some <span class="ds-hint">tokens <button class="ds-hint__mark"');
    expect(html).toContain('aria-label="What it means: Token"');
    expect(html).toContain('popover="manual"><span><strong>Token</strong> — a &lt;piece&gt;</span>');
  });

  it('names itself with an empty term, and keeps ids unique', () => {
    const html = withTerms('[**token**](#term:) and [Token](#term:).');
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(ids.filter((id) => id.startsWith('ds-hint'))).toHaveLength(2);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps the last word on the mark\'s line', () => {
    expect(withTerms('Its [big tokens](#term:token). Next.')).toContain('big <span class="ds-hint">tokens <button');
  });

  it('keeps the link text\'s markup, and the closing punctuation on the mark\'s line', () => {
    const html = withTerms('A [**token**](#term:), then [big *tokens*](#term:token)). Next.');
    expect(html).toContain('<span class="ds-hint"><strong>token</strong>\u00a0<button');
    expect(html).toContain('then <span class="ds-hint">big <em>tokens</em>\u00a0<button');
    expect(html).toMatch(/<\/span>,<\/span> then/);
    expect(html).toMatch(/<\/span>\)\.<\/span> Next\./);
  });

  it('fails an unknown term, naming the page', () => {
    expect(() => withTerms('A [word](#term:nope).')).toThrow("overview: unknown term 'nope'");
  });
});

// --- quantities -------------------------------------------------------------

describe('quantities', () => {
  it('sets a number and its unit apart, and leaves a word with digits alone', () => {
    const html = page(explainer({ overview: '## Q\n\nA 3 mm wall at 220W, not mp3s or H2D.\n' }));
    expect(html).toContain('A <span class="ds-quantity">3 mm</span> wall at <span class="ds-quantity">220W</span>,');
    expect(html).toContain('not mp3s or H2D.');
  });

  it('marks numbers joined by ×, x or – before one unit as one run', () => {
    const html = page(explainer({ overview: '## Q\n\nA 76 × 80 × 5.1 mm plate, 20x30mm pads, 5–10 min, 2x faster.\n' }));
    expect(html).toContain('A <span class="ds-quantity">76 × 80 × 5.1 mm</span> plate,');
    expect(html).toContain('<span class="ds-quantity">20x30mm</span> pads, <span class="ds-quantity">5–10 min</span>, 2x faster.');
  });
});

// --- excerpts, figures, live HTML, fences (test_features.py) ----------------

describe('source excerpts', () => {
  const SOURCE = 'one\ntwo\nthree\nfour\n';
  /** @type {string} */
  let repo;
  beforeEach(() => {
    repo = path.join(tmp, 'repo');
    fs.mkdirSync(path.join(repo, 'src'), { recursive: true });
    fs.writeFileSync(path.join(repo, 'src', 'a.py'), SOURCE);
    fs.writeFileSync(path.join(repo, 'src', 'b.js'), 'x\n/* a\nb */\ny\n');
    fs.symlinkSync('a.py', path.join(repo, 'src', 'link.py'));
    fs.writeFileSync(path.join(repo, 'src', 'loose.py'), SOURCE);
    git(repo, 'init', '-q');
    git(repo, 'add', 'src/a.py', 'src/b.js', 'src/link.py');
  });
  /**
   * @param {string} body
   * @param {Partial<Explainer>} [more]
   */
  const at = (body, more = {}) => explainer({ overview: `## O\n\n${body}\n` }, more, repo);
  /** @param {Explainer} ex */
  const entries = (ex) => Object.fromEntries(parse(ex).flatMap((p) => p.entries.map((e) => [e.key, e.body])));

  it('embeds only its lines, numbered as in the file', () => {
    const ex = at('See [two](../src/a.py#L2-L3).');
    expect(page(ex)).toContain('data-ds-open="src/a.py:2-3"');
    expect(entries(ex)['src/a.py:2-3']).toEqual({ kind: 'source', lines: ['two', 'three'], first: 2 });
  });

  it('takes a single line and a whole file', () => {
    const found = entries(at('[a](../src/a.py#L4) [all](../src/a.py)'));
    expect(found['src/a.py:4']).toMatchObject({ lines: ['four'], first: 4 });
    expect(found['src/a.py']).toMatchObject({ lines: ['one', 'two', 'three', 'four'], first: 1 });
  });

  it('highlights by suffix across lines', () => {
    const found = /** @type {{ lines: string[] }} */ (entries(at('[c](../src/b.js#L3)'))['src/b.js:3']);
    expect(found.lines).toEqual(['<span class="ds-hl--comment">b */</span>']);
  });

  it('works in a table cell', () => {
    expect(page(at('| A | B |\n|---|---|\n| [x](../src/a.py#L1) | y |'))).toContain('data-ds-open="src/a.py:1"');
  });

  it('opens a page\'s tab for a link to its file', () => {
    const ex = explainer({ overview: '## O\n\n[o](other.md)\n', other: '## Other\n' }, {}, repo);
    expect(page(ex)).toContain('<a class="ds-link" href="#other">o</a>');
    expect(entries(ex)).toEqual({});
  });

  it('draws an http link as a Link', () => {
    const ex = at('[x](https://example.org/a.py#L1)');
    expect(page(ex)).toContain('<a class="ds-link" href="https://example.org/a.py#L1">x</a>');
    expect(entries(ex)).toEqual({});
  });

  it('shows an http link\'s title as a note under its site', () => {
    const html = page(at('See [x](https://www.example.org/a "What is there."), then.'));
    expect(html).toContain('<span class="ds-link__site">example.org</span>What is there.');
    // The link follows; the mark after it holds the note and keeps the comma on its line.
    expect(html).toMatch(/<a class="ds-link" href="https:\/\/www.example.org\/a">x<\/a><span class="ds-hint">&#8288;\u00a0<button class="ds-hint__mark" type="button" data-ds-hint="(ds-hint-[^"]+)" aria-expanded="false" aria-label="A note on example.org">\?<\/button><span class="ds-hint__card" id="\1" popover="manual">.*?<\/span>,<\/span> then\./s);
  });

  it('joins a reference definition\'s wrapped note into one line', () => {
    const html = page(at('[x][r]\n\n[r]: https://example.org\n  "one\n  two"'));
    expect(html).toContain('example.org</span>one two');
  });

  it.each([
    [`[x](https://example.org "${'a'.repeat(421)}")`, 'past 420'],
    ['[x](other.md "a note")', 'only an http(s) link'],
    ['[x](#term:t "a note")', 'only an http(s) link'],
  ])('fails a note it cannot show: %s', (md, error) => {
    expect(() => page(at(md))).toThrow(error);
  });

  it.each([
    ['../src/a.py#L9', 'outside a.py'],
    ['../src/a.py#L3-L2', 'outside a.py'],
    ['../src/a.py#L0', 'outside a.py'],
    ['../src/a.py#top', 'is not #L'],
    ['../src/gone.py', 'no file'],
    ['../src/loose.py', 'not tracked'],
    ['../src/link.py', 'symlink'],
  ])('fails %s, naming page and link', (target, reason) => {
    expect(() => parse(at(`[x](${target})`))).toThrow(new RegExp(`overview: link ${target.replace(/[.#]/g, '\\$&')}: .*${reason}`));
  });

  it('refuses a checkout the outer repository ignores, unless declared public', () => {
    const inner = path.join(repo, 'private');
    fs.mkdirSync(inner);
    fs.writeFileSync(path.join(inner, 's.py'), SOURCE);
    git(inner, 'init', '-q');
    git(inner, 'add', 's.py');
    fs.writeFileSync(path.join(repo, '.gitignore'), 'private/\n');
    expect(() => parse(at('[s](../private/s.py)'))).toThrow('ignores');
    expect(Object.keys(entries(at('[s](../private/s.py#L1)', { publicCheckouts: [inner] })))).toEqual(['s.py:1']);
  });

  it('opens a tree row\'s href as an excerpt, and fails a bad one naming the tree', () => {
    const notes = path.join(repo, 'notes');
    fs.mkdirSync(notes);
    fs.writeFileSync(path.join(notes, 's.txt'), 'sample\n');
    const toml = path.join(notes, 'tree.toml');
    fs.writeFileSync(toml, '[[row]]\nname = "a.py"\ndepth = 0\nsample = "s.txt"\nhref = "../src/a.py#L1-L2"\n');
    const ex = at('::tree t::', { trees: { t: toml } });
    expect(page(ex)).toContain('data-ds-open="src/a.py:1-2"');
    fs.writeFileSync(toml, '[[row]]\nname = "a"\ndepth = 0\nsample = "s.txt"\nhref = "../src/loose.py"\n');
    expect(() => parse(at('::tree t::', { trees: { t: toml } }))).toThrow(/overview: tree t: link \.\.\/src\/loose\.py/);
    fs.writeFileSync(toml, '[[row]]\nname = "a"\ndepth = 0\nsample = "s.txt"\nread = "k"\nhref = "../src/a.py"\n');
    expect(() => parse(at('::tree t::', { trees: { t: toml }, files: { k: path.join(repo, 'src', 'a.py') } }))).toThrow('both');
  });
});

describe('figures, live HTML and fences', () => {
  /**
   * @param {string} name
   * @param {Buffer} [data]
   */
  const figure = (name, data = Buffer.from([0, 1])) => {
    fs.mkdirSync(path.join(tmp, 'content', 'figures'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'content', 'figures', name), data);
  };
  /**
   * @param {string} body
   * @param {Partial<Explainer>} [more]
   */
  const at = (body, more = {}) => explainer({ overview: `## O\n\n${body}\n` }, more);

  it.each(Object.entries(FIGURE_TYPES))('inlines %s as %s', (suffix, mime) => {
    figure(`x${suffix}`);
    const html = page(at(`![alt text](figures/x${suffix})`));
    expect(html).toContain(`src="data:${mime};base64,AAE="`);
    expect(html).toContain('alt="alt text"');
  });

  it('makes one image one figure with its caption', () => {
    figure('a.png');
    const html = page(at('![a](figures/a.png "A <caption>")'));
    expect(html).toContain('<div class="ds-figures"><figure class="ds-figure">');
    expect(html).toContain('A &lt;caption></figcaption>');
  });

  it('sets several images in a paragraph as a row', () => {
    figure('a.png');
    figure('b.svg');
    const html = page(at('![a](figures/a.png)\n![b](figures/b.svg)'));
    expect(html.match(/class="ds-figures ds-figures--row"/g)).toHaveLength(1);
    expect(html.match(/<figure class="ds-figure">/g)).toHaveLength(2);
    expect(html).toContain('ds-figure__img--svg');
  });

  it('keeps an image among text inline', () => {
    figure('a.png');
    const html = page(at('Look ![a](figures/a.png) here.'));
    expect(html).not.toContain('<figure');
    expect(html).toContain('<p>Look <img');
  });

  it.each([
    ['figures/gone.png', 'no file'],
    ['figures/a.gif', 'not one of'],
    ['https://example.org/a.png', 'not a file'],
    ['/etc/a.png', 'not a file'],
  ])('fails %s', (src, reason) => {
    figure('a.gif');
    expect(() => parse(at(`![x](${src})`))).toThrow(new RegExp(`overview: figure ${src.replace(/[.]/g, '\\.')}: .*${reason}`));
  });

  it('draws a live fence as a sandboxed frame beside its numbered source', () => {
    const html = page(at('```html live\n<p>hi</p>\n<b>x</b>\n```'));
    expect(html).toMatch(/<iframe[^>]*sandbox="allow-same-origin"/);
    expect(html).not.toContain('allow-scripts');
    expect([...html.matchAll(/data-n="(\d+)"/g)].map((m) => m[1])).toEqual(['1', '2']);
  });

  it('carries frame styles into the frame, and names it in the explainer\'s words', () => {
    const sheet = path.join(tmp, 'extra.css');
    fs.writeFileSync(sheet, '.only-in-frame { color: inherit; }');
    const html = page(at('```html live\n<p>x</p>\n```', { frameStyles: [sheet], words: { live: 'Пример' } }));
    expect(html).toContain('data-ds-live=".only-in-frame { color: inherit; }"');
    expect(html).toContain('title="Пример"');
  });

  it('keeps live for html', () => {
    expect(() => parse(at('```python live\nx\n```'))).toThrow('html live');
  });

  it.each(['go', 'sh', 'kotlin', 'glsl', 'unheard-of'])('renders a %s fence, escaped', (lang) => {
    const html = page(at(`\`\`\`${lang}\nval x = 1 < 2\n\`\`\``));
    expect(html).toContain('&lt;');
    expect(html).toContain('<pre');
  });

  it('highlights Kotlin without a code index, and leaves GLSL plain', () => {
    expect(page(at('```kotlin\nval x = 1\n```'))).toContain('ds-hl--keyword');
    expect(page(at('```glsl\nvoid main() {}\n```'))).not.toContain('ds-hl-');
  });
});

// --- second level, asides, glossary ------------------------------------------

describe('second level', () => {
  const pages = { overview: '## O\n\nx\n', agents: '## Agents\n\na\n', claude: '## Claude\n\nc\n', tips: '## Tips\n\nt\n' };
  const under = { agents: ['claude'] };

  it('tabs the first level on top and the second inside its group', () => {
    const { body } = standalone(explainer(pages, { under, words: { overview: 'Обзор' } }));
    expect([...body.matchAll(/data-ds-tab="([\w-]+)"/g)].map((m) => m[1])).toEqual(['overview', 'agents', 'tips', 'agents', 'claude']);
    const group = /** @type {RegExpMatchArray} */ (clean(body).match(/<div data-ds-tab-group="" hidden="">(.*?)<\/div>\s*<section id="tips"/s))[1];
    expect(group).toMatch(/Обзор/);
    expect(group).toMatch(/<section id="agents" class/);
    expect(group).toMatch(/<section id="claude" hidden=""/);
    expect(group).not.toContain('ds-tabs__numeral');
  });

  it('carries the level in parts, the group\'s own page shown inside it', () => {
    const parts = /** @type {import('../src/types.js').ReadingParts} */ (
      TEMPLATES.reading.parts?.(explainer(pages, { under }), { css: '', js: '' })
    );
    expect(parts.pages.map((p) => p.under)).toEqual([undefined, undefined, 'agents', undefined]);
    expect(parts.pages.map((p) => / hidden=""/.test(p.html))).toEqual([false, false, true, true]);
    expect(parts.shell.overview).toBe('Overview');
    const wrap = TEMPLATES['reading-parts'];
    const html = clean(render(wrap.component, { props: wrap.props(parts, {}) }).body);
    expect(html).toMatch(/<div data-ds-tab-group="" hidden="">.*<section id="claude" hidden=""/s);
  });

  it('fails a level that names no page, or a third one', () => {
    expect(() => parse(explainer(pages, { under: { agents: ['nope'] } }))).toThrow(/under.*nope/);
    expect(() => parse(explainer(pages, { under: { agents: ['claude'], claude: ['tips'] } }))).toThrow(/under.*claude/);
  });
});

describe('asides', () => {
  const history = '## History\n\nTwo *short* sentences.\n\n### Then\n\nThe long story.\n';
  const one = (/** @type {Partial<Explainer>} */ more = {}, body = history) => {
    const ex = explainer({ overview: '## O\n\nBefore.\n\n::aside history::\n' }, { asides: ['history'], ...more });
    fs.writeFileSync(path.join(tmp, 'content', 'history.md'), body);
    return ex;
  };

  it('draws the summary and a button, the rest a page entry', () => {
    const html = page(one({ words: { aside: 'tldr', expand: 'Расскажи подробнее' } }));
    expect(html).toMatch(/<strong class="ds-aside__label">tldr<\/strong>: Two <em>short<\/em> sentences\./);
    expect(html).toMatch(/<button[^>]*data-ds-open="history"[^>]*>Расскажи подробнее<\/button>/);
    const entry = /** @type {RegExpMatchArray} */ (html.match(/<template data-ds-entry="history" data-ds-title="History" data-ds-page="">(.*?)<\/template>/s))[1];
    expect(entry).toContain('ds-section--bare');
    expect(entry).toContain('The long story.');
    expect(entry).not.toContain('Two <em>short');
    expect(html).not.toContain('data-ds-tab="history"');
  });

  it('fails one without a summary, opened twice, never opened, or holding a demo or columns', () => {
    expect(() => parse(one({}, '## History\n\n### Then\n\nText.\n'))).toThrow(/history: an aside opens with its summary/);
    expect(() => parse(one({}, '## History\n\nOnly a summary.\n'))).toThrow(/summary/);
    const twice = explainer({ overview: '## O\n\n::aside history::\n\n::aside history::\n' }, { asides: ['history'] });
    fs.writeFileSync(path.join(tmp, 'content', 'history.md'), history);
    expect(() => parse(twice)).toThrow(/opened twice/);
    const never = explainer({ overview: '## O\n\nx\n' }, { asides: ['history'] });
    expect(() => parse(never)).toThrow(/asides no page opens.*history/);
    expect(() => parse(one({}, `${history}\n::aside history::\n`))).toThrow(/unknown marker|aside/);
    expect(() => parse(one({}, `${history}\n::cols::\nA\n::col::\nB\n::end::\n`))).toThrow(/history: an aside is one column/);
  });

  it('opens the glossary whole from the header, and from the strip in parts', () => {
    const ex = explainer({ overview: '## O\n\nx\n' }, { glossary: 'words', labels: { words: 'Словарь' } });
    fs.writeFileSync(path.join(tmp, 'content', 'words.md'), '## Words\n\n| a | b |\n|---|---|\n| c | d |\n');
    const { body } = standalone(ex);
    expect(body).toMatch(/<button[^>]*data-ds-open="words"[^>]*>Словарь<\/button>/);
    expect(clean(body)).toMatch(/<template data-ds-entry="words" data-ds-title="Words" data-ds-page="">/);
    const parts = /** @type {import('../src/types.js').ReadingParts} */ (TEMPLATES.reading.parts?.(ex, { css: '', js: '' }));
    expect(parts.glossary).toEqual({ id: 'words', label: 'Словарь' });
    expect(parts.pages[0].html).toContain('data-ds-entry="words"');
    const wrap = TEMPLATES['reading-parts'];
    expect(render(wrap.component, { props: wrap.props(parts, {}) }).body).toMatch(/data-ds-open="words"/);
  });
});
