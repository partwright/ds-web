// hang's tests, ported: what the model refuses, what the story components draw, and that every
// layout has a component the reference page draws.
import fs from 'node:fs';
import { parse as parseToml } from 'smol-toml';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import * as components from '../src/components/index.js';
import ComicRow from '../src/components/story/ComicRow/ComicRow.svelte';
import Media from '../src/components/story/Media/Media.svelte';
import Pair from '../src/components/story/Pair/Pair.svelte';
import Split from '../src/components/story/Split/Split.svelte';
import StoryHead from '../src/components/story/StoryHead/StoryHead.svelte';
import TextPage from '../src/components/story/TextPage/TextPage.svelte';
import TreePage from '../src/components/story/TreePage/TreePage.svelte';
import { SAMPLE_ROWS, anchor, panelRatios, place, trimSample } from '../src/story/layout.js';
import { InvalidDocument, LAYOUTS, Layout, validate } from '../src/story/model.js';

const SPECIMEN = new URL('../examples/story/story.toml', import.meta.url);
const REFERENCE = new URL('../reference/pages/story.svelte', import.meta.url);

const OK = `
title = "T"
[[page]]
layout = "text"
text = "hello"
`;

/** @param {string} text */
const parse = (text) => validate(parseToml(text));

/**
 * @param {() => unknown} run
 * @returns {string[]}
 */
function problemsOf(run) {
  try {
    run();
  } catch (e) {
    if (e instanceof InvalidDocument) return e.problems;
    throw e;
  }
  return [];
}

/** @param {string} text */
const problems = (text) => problemsOf(() => parse(text));

/**
 * Markup without Svelte's hydration comments, scoping hashes and inter-tag space, so a test reads as hang's did.
 * @template {Record<string, unknown>} P
 * @param {import('svelte').Component<P>} component
 * @param {P} props
 */
function draw(component, props) {
  return render(component, { props })
    .body.replace(/<!--.*?-->/gs, '')
    .replace(/ ?svelte-[a-z0-9]+/g, '')
    .replace(/ class=""/g, '')
    .replace(/>\s+</g, '><');
}

describe('the model', () => {
  it('parses the specimen, and every layout is on it', () => {
    const used = new Set(parse(fs.readFileSync(SPECIMEN, 'utf8')).pages.map((p) => p.layout));
    expect([...Object.keys(LAYOUTS)].filter((l) => !used.has(/** @type {import('../src/types.js').StoryLayout} */ (l)))).toEqual([]);
  });

  it('needs a title and a page', () => {
    expect(problems('x = 1')).toEqual(['title: required', 'page: a document has at least one page']);
    expect(problems(OK)).toEqual([]);
  });

  it('reports every problem at once', () => {
    const found = problems(`
title = "T"
[[page]]
layout = "nowhere"
[[page]]
layout = "split"
side = "up"
`);
    expect(found).toHaveLength(5);
    expect(found[0]).toBe('page[1].layout: "nowhere" is not one of cover, text, single, split, strip, pair, tree, comic, log');
  });

  it('needs alt text on a picture', () => {
    expect(
      problems(`
title = "T"
[[page]]
layout = "single"
[[page.media]]
src = "a.svg"
`),
    ).toEqual(['page[1].media[1].alt: required']);
  });

  it('bounds the media count by the layout', () => {
    expect(
      problems(`
title = "T"
[[page]]
layout = "strip"
text = "one is not a strip"
[[page.media]]
src = "a.svg"
alt = "a"
`),
    ).toEqual(['page[1]: a strip takes 2 to 4 media, got 1']);
  });

  it('takes no boolean as a fact', () => {
    expect(problems(OK.replace('[[page]]', '[facts]\nsigned = true\n[[page]]'))).toEqual([
      'facts.signed: must be a string or number',
    ]);
  });

  it('lets a media inherit the page aspect and override it', () => {
    const doc = parse(`
title = "T"
[[page]]
layout = "strip"
aspect = "1:1"
[[page.media]]
src = "a.svg"
alt = "a"
[[page.media]]
src = "b.svg"
alt = "b"
aspect = "4:3"
`);
    expect(doc.pages[0].media.map((m) => m.aspect)).toEqual([
      [1, 1],
      [4, 3],
    ]);
    const wide = OK.replace('layout = "text"', 'layout = "text"\naspect = "wide"');
    expect(problems(wide)).toEqual(['page[1].aspect: write it as "W:H"']);
  });

  it('accepts a plain object, so JSON works without TOML', () => {
    expect(validate({ title: 'T', page: [{ layout: 'text', text: 'x' }] }).pages).toHaveLength(1);
  });

  it('refuses a document that is not a table', () => {
    expect(problemsOf(() => validate([]))).toEqual(['document is not a table']);
  });

  /** @param {Record<string, unknown>} page */
  const pair = (page) => problemsOf(() => validate({ title: 'T', page: [{ layout: 'pair', ...page }] }));

  it('gives a pair two columns and no text', () => {
    expect(pair({ columns: ['a', 'b'] })).toEqual([]);
    expect(pair({ columns: ['a'] })).toEqual(['page[1].columns: a pair takes 2 strings of markdown']);
    expect(pair({ columns: ['a', 'b'], text: 'c' })).toEqual(["page[1].text: a pair's prose goes in its columns"]);
    expect(problems(OK.replace('text = "hello"', 'columns = ["a", "b"]'))).toEqual([
      'page[1].columns: only a pair has columns',
    ]);
  });

  it('gives a pair one more line per column and nothing else one', () => {
    expect(pair({ columns: ['a', 'b'], more: ['[m](#p1)', ''] })).toEqual([]);
    expect(pair({ columns: ['a', 'b'], more: ['m'] })).toEqual(['page[1].more: one string per column, "" for none']);
    expect(problems(OK + 'more = ["a", "b"]\n')).toEqual(['page[1].more: only a pair has more links']);
  });

  /** @param {...Record<string, unknown>} rows */
  const tree = (...rows) => problemsOf(() => validate({ title: 'T', page: [{ layout: 'tree', row: rows }] }));

  it('steps a tree row at most one level deeper', () => {
    expect(tree({ name: 'a/' }, { name: 'b', depth: 1 })).toEqual([]);
    const deeper = 'page[1].row[2].depth: a whole number, at most one deeper than the row above';
    expect(tree({ name: 'a/' }, { name: 'b', depth: 2 })).toEqual([deeper]);
    expect(tree({ name: 'a', depth: true })).toEqual([deeper.replace('row[2]', 'row[1]')]);
  });

  it('gives a tree rows and one default, and nothing else rows', () => {
    expect(tree()).toEqual(['page[1]: a tree takes 1 to 24 rows, got 0']);
    const two = [
      { name: 'a', why: 'w', default: true },
      { name: 'b', why: 'w', default: true },
    ];
    expect(tree(...two)).toEqual(['page[1].row: at most one row is the default']);
    expect(tree({ name: 'a', default: true })).toEqual(['page[1].row: the default row needs a why or a sample to show']);
    expect(problems(OK + '[[page.row]]\nname = "a"\n')).toEqual(['page[1].row: only a tree has rows']);
  });

  const INSET = `
title = "T"
[[page]]
layout = "single"
[[page.media]]
src = "a.png"
alt = "a drawing"
[page.media.inset]
src = "sign.jpg"
alt = "the real <sign>"
`;

  it('needs a src and alt text on an inset', () => {
    const found = problems(INSET.replace('src = "sign.jpg"\n', '').replace('alt = "the real <sign>"', ''));
    expect(found).toEqual(['page[1].media[1].inset.src: required', 'page[1].media[1].inset.alt: required']);
  });

  const PANEL = { src: 'a.svg', alt: 'a' };
  /**
   * @param {Record<string, unknown>[]} media
   * @param {Record<string, unknown>} [page]
   */
  const comic = (media, page = {}) =>
    problemsOf(() => validate({ title: 'T', page: [{ layout: 'comic', media, ...page }] }));

  it('makes a comic row three cells and a panel one to three of them', () => {
    expect(comic([{ ...PANEL, span: 2 }, PANEL])).toEqual([]);
    expect(comic([{ ...PANEL, span: 2 }, { ...PANEL, span: 2 }])).toEqual([
      'page[1]: a comic row is 3 cells wide, its spans add up to more',
    ]);
    const span = 'page[1].media[1].span: a whole number of cells, 1 to 3';
    expect(comic([{ ...PANEL, span: 4 }])).toEqual([span]);
    expect(comic([{ ...PANEL, span: true }])).toEqual([span]);
  });

  it('gives a panel at most two boxes and a label only over one', () => {
    expect(comic([{ ...PANEL, boxes: ['a', 'b', 'c'] }])).toEqual(['page[1].media[1].boxes: at most 2 strings of markdown']);
    expect(comic([{ ...PANEL, label: 'Monday' }])).toEqual([
      'page[1].media[1].label: a label heads the first box, and there is none',
    ]);
  });

  it('keeps a panel to the row shape and its words in boxes', () => {
    expect(comic([{ ...PANEL, aspect: '1:1', caption: 'c' }])).toEqual([
      'page[1].media[1].aspect: a comic row shares one cell shape; set it on the page',
      "page[1].media[1].caption: a comic panel's words go in its boxes",
    ]);
  });

  it('gives only a comic panel a span, label or boxes', () => {
    const found = problems(`
title = "T"
[[page]]
layout = "single"
[[page.media]]
src = "a.svg"
alt = "a"
span = 2
label = "x"
boxes = ["y"]
`);
    expect(found).toEqual(['span', 'label', 'boxes'].map((key) => `page[1].media[1].${key}: only a comic panel has one`));
  });

  it('makes a page id a slug, unique, and never a number anchor', () => {
    /** @param {...string} ids */
    const pageIds = (...ids) =>
      problemsOf(() => validate({ title: 'T', page: ids.map((id) => ({ layout: 'text', text: 'x', id })) }));
    expect(pageIds('bench', 'pole-2')).toEqual([]);
    expect(pageIds('Bench')).not.toEqual([]);
    expect(pageIds('2nd')).not.toEqual([]);
    expect(pageIds('p3')).not.toEqual([]);
    expect(pageIds('bench', 'bench')).toEqual(['page: id "bench" is on more than one page']);
  });
});

describe('the layout helpers', () => {
  it('number a page as a plate and anchor it by id over number', () => {
    expect(place(1, 1)).toBe('01 / 01');
    expect(place(7, 120)).toBe('007 / 120');
    expect(anchor({ id: '' }, 1)).toBe('p1');
    expect(anchor({ id: 'bench' }, 2)).toBe('bench');
  });

  it('trim a sample: four rows of a CSV, cells clipped, twelve lines of anything else', () => {
    const csv = 'k,v\n' + Array.from({ length: 9 }, (_, n) => `${n},${'x'.repeat(30)}\n`).join('');
    const sample = trimSample('s.csv', csv);
    if (!('table' in sample)) throw new Error('a CSV is a table');
    expect(sample.table.head).toEqual(['k', 'v']);
    expect(sample.table.rows).toHaveLength(SAMPLE_ROWS);
    expect(sample.table.rows[0][1]).toBe('x'.repeat(21) + '…');
    const json = trimSample('d.json', Array.from({ length: 20 }, (_, n) => `"${n}"`).join('\n'));
    expect(json).toEqual({ text: Array.from({ length: 12 }, (_, n) => `"${n}"`).join('\n') + '\n…', lang: 'json' });
    expect(trimSample('q.csv', 'a,"b, c","d ""e"""\n')).toEqual({ table: { head: ['a', 'b, c', 'd "e"'], rows: [] } });
  });
});

describe('the story components', () => {
  it('draw the head and a page with its number, anchor and side', () => {
    const head = draw(StoryHead, { title: 'T & U', standfirst: 's' });
    expect(head).toContain('<h1 class="ds-wall">T &amp; U</h1>');
    const html = draw(Split, {
      id: 'p1',
      number: place(1, 1),
      side: 'right',
      text: '<p>see</p>',
      media: { src: '/assets/a.svg', alt: 'a "b"', aspect: [4, 3], key: 'p1m1' },
    });
    expect(html).toContain('<section class="ds-story-page ds-story-page--split ds-story-page--right" id="p1">');
    expect(html).toContain('01 / 01');
    expect(html).toContain('<img class="ds-media__img" src="/assets/a.svg" alt="a &quot;b&quot;" loading="lazy" style="aspect-ratio: 4 / 3"');
  });

  it('inline a drawing without its prolog', () => {
    const prolog = '<?xml version="1.0"?>\n<!DOCTYPE svg>\n<!-- by cad -->\n<svg viewBox="0 0 4 3"><g/></svg>\n';
    const html = draw(Media, { src: 'd.SVG', svg: prolog, alt: 'a <plate>', aspect: [4, 3], caption: 'c', key: 'k' });
    expect(html).toContain(
      '<figure class="ds-media"><div class="ds-drawing" role="img" aria-label="a &lt;plate>" style="aspect-ratio: 4 / 3"><svg viewBox="0 0 4 3"><g/></svg></div>',
    );
    expect(html).toContain('<figcaption class="ds-label">c</figcaption>');
    expect(html).not.toMatch(/<\?xml|DOCTYPE|by cad|<img/);
  });

  it('open an inset full size without a script', () => {
    const html = draw(Media, { src: 'a.png', alt: 'a', inset: { src: '/x/sign.jpg', alt: 'the real <sign>' }, key: 'p1m1' });
    expect(html).toContain('popovertarget="p1m1-inset"');
    expect(html).toContain('id="p1m1-inset" popover="auto"');
    expect(html.match(/src="\/x\/sign.jpg"/g)).toHaveLength(2);
    expect(html).not.toContain('<script');
  });

  it('put a pair\'s more line last in its column and leave an empty one out', () => {
    const html = draw(Pair, { id: 'p1', heading: 'H', columns: ['<p><em>a</em></p>', '<p>b</p>'], more: ['<a href="#p1">m</a>', ''] });
    expect(html).toContain(
      '<div class="ds-pair"><div class="ds-pair__column"><div class="ds-prose"><p><em>a</em></p></div><p class="ds-label"><a href="#p1">m</a></p></div><div class="ds-pair__column"><div class="ds-prose"><p>b</p></div></div></div>',
    );
    expect(html.match(/ds-label/g)).toHaveLength(1);
    expect(html.indexOf('ds-story-page__heading')).toBeLessThan(html.indexOf('ds-pair'));
  });

  it('draw a tree page as reading\'s Tree: a why alone selects, a title replaces the name', () => {
    const rows = [
      { name: 'out/', depth: 0 },
      { name: 'a_b.csv', depth: 1, why: 'w', default: true, sample: trimSample('s.csv', 'k,v\n1,2\n') },
      { name: 'c/', depth: 1, why: '<em>only</em> why' },
      { name: 'd.json', depth: 2, title: '<a href="/d.json">d.json</a>', sample: trimSample('d.json', '"1"') },
    ];
    const html = draw(TreePage, { id: 'p1', rows });
    expect(html).toContain('<div class="ds-tree" data-ds-tree="p1">');
    expect([...html.matchAll(/class="ds-tree__g(?: ds-tree__g--(\w+))?"/g)].map((m) => m[1] ?? 'none')).toEqual([
      'tee',
      'end',
      'none',
      'end',
    ]);
    expect(html.match(/<li[^>]*tabindex="0"/g)).toHaveLength(3);
    expect(html).toContain('<div class="ds-tree__pv-why"><em>only</em> why</div>');
    expect(html).toContain('<div class="ds-tree__pv-name"><a href="/d.json">d.json</a></div>');
    expect(html).toContain('<pre><code>"1"</code></pre>');
    expect(html).toContain('class="ds-table ds-table--compact"');
  });

  const long = 'word '.repeat(30).trim();

  it('put a comic panel\'s boxes over the picture in reading order, with no page number', () => {
    const html = draw(ComicRow, {
      id: 'p1',
      number: '01 / 01',
      aspect: [4, 3],
      panels: [
        { src: 'a.svg', alt: 'a', span: 2, label: 'Mon <1>', boxes: [{ html: '<em>one</em>', words: 'one' }, { html: long, words: long }], key: 'p1m1' },
        { src: 'a.svg', alt: 'a', key: 'p1m2' },
      ],
    });
    expect(html).not.toContain('ds-story-page__number');
    const figures = [...html.matchAll(/<figure class="([^"]+)" style="([^"]+)"/g)].map((m) => [m[1], m[2]]);
    expect(figures).toEqual([
      ['ds-comic-row__panel ds-comic-row__panel--span2', '--ds-comic-wide: 2.667; --ds-comic-narrow: 1.5'],
      ['ds-comic-row__panel ds-comic-row__panel--span1 ds-comic-row__panel--silent', '--ds-comic-wide: 1.333; --ds-comic-narrow: 1.333'],
    ]);
    expect(html).toContain(
      '<p class="ds-comic-row__box ds-comic-row__box--first ds-comic-row__box--short"><span class="ds-label">Mon &lt;1></span><em>one</em></p>',
    );
    expect(html).toContain(`<p class="ds-comic-row__box ds-comic-row__box--last">${long}</p>`);
  });

  it('measure a box by what it reads, not its markup', () => {
    const url = 'https://example.org/' + 'x'.repeat(200);
    const html = draw(ComicRow, {
      id: 'p1',
      panels: [{ src: 'a.svg', alt: 'a', boxes: [{ html: `<a href="${url}">1</a>`, words: '1' }], key: 'p1m1' }],
    });
    expect(html).toContain('ds-comic-row__box--short');
    expect(panelRatios(3, null)).toEqual({ wide: '3', narrow: '1.5' });
  });

  it('wear a modifier only where a layout moves something', () => {
    expect(draw(TextPage, { id: 'p1', text: '<p>x</p>' })).toContain('<section class="ds-story-page" id="p1">');
  });
});

// A new layout is four edits: a Layout member, its range, a component, a page in the reference.
// This is what fails until the last is done.
const COMPONENT = Object.freeze({
  [Layout.COVER]: 'Cover',
  [Layout.TEXT]: 'TextPage',
  [Layout.SINGLE]: 'Single',
  [Layout.SPLIT]: 'Split',
  [Layout.STRIP]: 'Strip',
  [Layout.PAIR]: 'Pair',
  [Layout.TREE]: 'TreePage',
  [Layout.COMIC]: 'ComicRow',
  [Layout.LOG]: 'Log',
});

describe('layouts and components', () => {
  it('give every layout a range, a component and a place on the reference page', () => {
    const reference = fs.readFileSync(REFERENCE, 'utf8');
    expect(Object.keys(LAYOUTS).sort()).toEqual(Object.values(Layout).sort());
    expect(Object.keys(COMPONENT).sort()).toEqual(Object.values(Layout).sort());
    for (const name of Object.values(COMPONENT)) {
      expect(components, name).toHaveProperty(name);
      expect(reference, name).toMatch(new RegExp(`<${name}\\b`));
    }
  });
});

describe('the log, fits, kinds and the viewer', () => {
  const LOG = `
title = "T"
[[page]]
layout = "log"
version = "3-5"
date = "4 Nov"
heading = "h"
gallery = "build"
[[page.media]]
src = "a.png"
alt = "a"
aspect = "4:3"
kind = "shot"
full = "a-big.png"
caption-style = "prose"
`;

  it('reads a log entry\'s rail and its pictures\' fields', () => {
    const [page] = parse(LOG).pages;
    expect(page.version).toEqual({ from: 3, to: 5 });
    expect([page.date, page.pending, page.fit, page.gallery]).toEqual(['4 Nov', false, 'height', 'build']);
    expect(page.media[0]).toMatchObject({ kind: 'shot', full: 'a-big.png', captionStyle: 'prose', gallery: null });
  });

  it('refuses what only a log, a strip or a picture may say', () => {
    expect(problems(LOG.replace('"3-5"', '"5-3"'))).toEqual([
      'page[1].version: a whole number, or "N-M" for versions collapsed into one entry',
    ]);
    expect(problems(`${OK}version = 1\nfit = "height"\ngallery = "X"\ncaption-style = "loud"`)).toEqual([
      'page[1].version: only a log entry has one',
      'page[1].fit: only a strip has a fit',
      'page[1].gallery: a name in a-z, 0-9 and hyphens, or false',
      'page[1].caption-style: must be label, prose, none, viewer',
    ]);
    expect(problems(LOG.replace('kind = "shot"', 'kind = "x"'))).toEqual(['page[1].media[1].kind: must be photo, drawing, shot']);
    expect(problems(LOG.replace('aspect = "4:3"\n', ''))).toEqual([
      "page[1].fit: a row at one height needs every picture's aspect",
    ]);
  });

  it('reads caption-style = "viewer" on a page and on a picture', () => {
    const doc = parse(LOG.replace('caption-style = "prose"', 'caption-style = "viewer"').replace('gallery = "build"', 'gallery = "build"\ncaption-style = "viewer"'));
    expect([doc.pages[0].captionStyle, doc.pages[0].media[0].captionStyle]).toEqual(['viewer', 'viewer']);
  });

  it('keeps a viewer caption off the page but in the figure the viewer clones', () => {
    const props = { src: 'a.png', alt: 'a', caption: 'the <em>side</em>', captionStyle: /** @type {const} */ ('viewer'), key: 'k' };
    const shown = draw(Media, { ...props, gallery: 'g' });
    expect(shown).toContain('<figcaption hidden="">the <em>side</em></figcaption>');
    expect(shown).toContain('data-ds-caption-style="viewer"');
    expect(draw(Media, props)).toContain('<figcaption class="ds-label">the <em>side</em></figcaption>');
  });

  it('keeps a picture out of the viewer with gallery = false', () => {
    expect(parse(LOG.replace('kind = "shot"', 'gallery = false')).pages[0].media[0].gallery).toBe(false);
  });
});
