// The page templates: a document in, the props and markup the components and client modules
// key on out, rendered as ssr.js renders them but without the built dist.
import fs from 'node:fs';
import { parse as parseToml } from 'smol-toml';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { validate } from '../src/story/model.js';
import { TEMPLATES } from '../src/templates/index.js';
import { story } from '../src/templates/Story/build.js';
import { block, words } from '../src/markdown/prose.js';

const SPECIMEN = parseToml(fs.readFileSync(new URL('../examples/story/story.toml', import.meta.url), 'utf8'));

/** @param {string} html */
const markup = (html) => html.replace(/<!--.*?-->/gs, '').replace(/ svelte-[a-z0-9]+/g, '');

/**
 * @param {string} name
 * @param {unknown} doc
 * @param {Record<string, unknown>} [options]
 */
const draw = (name, doc, options = {}) => {
  const t = TEMPLATES[name];
  return markup(render(t.component, { props: t.props(doc, options) }).body);
};

describe('story', () => {
  it('counts a box\'s words from its Markdown source, not its HTML', () => {
    expect(words('Two *men* in [orange](https://example.com/x) and `code`')).toBe('Two men in orange and code');
  });

  it('draws a story\'s quantities and code with core\'s components, and strikes through', () => {
    const html = markup(block('A 3 mm wall, `x = 1`, ~~gone~~.'));
    expect(html).toBe('<p>A <span class="ds-quantity">3 mm</span> wall, <code class="ds-code">x = 1</code>, <s>gone</s>.</p>');
  });

  it('builds every layout, the tree rows and the viewer groups', () => {
    const { pages, viewer } = story(validate(SPECIMEN), { sample: () => 'a,b\n1,2\n' });
    expect(viewer).toBe(true);
    const tree = /** @type {{ rows: import('../src/types.js').TreeRow[] }} */ (pages.find((p) => p.layout === 'tree')?.props);
    const walk = tree.rows.find((r) => r.name === 'walk.json');
    expect(walk?.title).toBe('<a href="source/signs.py">walk.json</a>');
    expect(walk?.why).toContain('<a href="#week">the check</a>');
    expect(tree.rows.find((r) => r.name === 'signs.csv')?.sample).toEqual({ table: { head: ['a', 'b'], rows: [['1', '2']] } });
    const groups = pages.flatMap((p) => /** @type {Array<{ gallery?: unknown }>} */ ([p.props.media ?? []].flat()).map((m) => m.gallery));
    expect(new Set(groups)).toEqual(new Set(['story', 'bracket', false]));
  });

  it('opens a comic panel in the viewer only when its page or itself names a group', () => {
    const panel = { src: 'a.png', alt: 'a', boxes: ['x'] };
    const doc = (/** @type {Record<string, unknown>} */ extra) =>
      validate({ title: 'C', page: [{ layout: 'comic', media: [panel, { ...panel, gallery: 'own' }], ...extra }] });
    const groups = (/** @type {Record<string, unknown>} */ extra) =>
      /** @type {Array<{ gallery: unknown }>} */ (story(doc(extra)).pages[0].props.panels).map((p) => p.gallery);
    expect(groups({})).toEqual([false, 'own']);
    expect(groups({ gallery: 'row' })).toEqual(['row', 'own']);
    const html = draw('story', { title: 'C', page: [{ layout: 'comic', gallery: 'row', media: [panel] }] }, { fragment: true });
    expect(html).toContain('class="ds-opener ds-opener--fill" data-ds-gallery="row"');
  });

  it('returns one article as a fragment, the viewer inside it', () => {
    const html = draw('story', SPECIMEN, { fragment: true });
    expect(html.match(/<article/g)?.length).toBe(1);
    expect(html.trim().startsWith('<article>') && html.trim().endsWith('</article>')).toBe(true);
    expect(html).toContain('data-ds-gallery-view');
    expect(html).toContain('class="ds-log"');
  });

  it('puts two moods on one page, anchors prefixed, a switch on top', () => {
    const light = { title: 'L', page: [{ layout: 'text', id: 'a', text: 'x' }] };
    const dark = { title: 'D', page: [{ layout: 'text', text: 'y' }] };
    const html = draw('story', light, { fragment: true, moods: [{ scheme: 'light', doc: light }, { scheme: 'dark', doc: dark }] });
    expect(html).toContain('data-ds-scheme-switch');
    expect([...html.matchAll(/data-scheme="(\w+)"/g)].map((m) => m[1])).toEqual(['light', 'dark']);
    expect(html).toContain('id="light-a"');
    expect(html).toContain('id="dark-p1"');
  });
});

describe('chrome', () => {
  it('draws the shell around a fragment, neighbours as rel links', () => {
    const html = draw('chrome', {
      fragment: '<article>body</article>',
      title: 'A model',
      kind: 'made',
      count: ['3d printer', 'model 1 of 2'],
      neighbours: { up: { href: '/#/physical', label: 'all models' }, next: { href: '/made/b/', label: 'B' } },
      schemes: ['auto', 'white', 'black'],
      site: { href: '/', label: 'partwright' },
    });
    expect(html).toContain('<article>body</article>');
    expect(html).toContain('<a href="/made/b/" rel="next">B</a>');
    expect(html).toContain('<a href="/#/physical" rel="up">all models</a>');
    expect(html).toContain('model 1 of 2');
    expect(html).not.toContain('rel="prev"');
  });
});

describe('chrome facts and place', () => {
  it('draws facts as a spec under the opening and leaves the band\'s end to the tabs', () => {
    const html = draw('chrome', { fragment: '<p>x</p>', title: 'T', facts: [['Printer', '<em>A1</em>']], count: ['3d printer', 'unused'], place: true });
    expect(html).toMatch(/<\/h1>[\s\S]*<dl class="ds-spec"> <dt>Printer<\/dt> <dd><em>A1<\/em><\/dd><\/dl>[\s\S]*ds-count-band/);
    expect(html).toContain('<span data-ds-tabs-place=""></span>');
    expect(html).not.toContain('unused');
  });

  it('takes a story\'s facts when the frame titles it', () => {
    const doc = { title: 'S', facts: { Printer: '*A1*' }, page: [{ layout: 'text', text: 'Body.' }] };
    const framed = draw('story', doc, { chrome: { title: 'S' } });
    expect(framed).toContain('<dt>Printer</dt> <dd><em>A1</em></dd>');
    expect(framed).not.toContain('ds-story-head');
    expect(draw('story', doc, { chrome: { title: 'S' }, storyHead: true }).match(/<dt>Printer/g)).toHaveLength(1);
  });
});

describe('index, door and shelf', () => {
  const index = {
    schemes: ['auto', 'white', 'black'],
    wordmark: 'w',
    standfirst: 's',
    groups: [
      { name: 'web', blurb: 'b', items: [{ name: 'a', medium: 'm' }, { name: 'b', medium: 'm', archived: true }] },
      { name: 'bots', items: [{ name: 'c', medium: 'm' }] },
    ],
    door: { word: 'boo', label: 'nothing to escape from' },
  };

  it('counts sections and works, opens the first room and holds the others', () => {
    const html = draw('index', index);
    expect(html).toContain('2 sections');
    expect(html).toContain('3 works');
    expect(html).toMatch(/id="web" role="tabpanel"(?! hidden)/);
    expect(html).toMatch(/id="bots" role="tabpanel" hidden/);
    expect(html).toContain('data-ds-door="escape"');
  });

  it('names what an index document lacks', () => {
    expect(() => draw('index', { groups: [] })).toThrow(/wordmark: required[\s\S]*groups: at least one/);
  });

  it('draws a door and a shelf of covers, a cover per mood', () => {
    expect(draw('door', { word: 'w', label: 'l' })).toContain('class="ds-door__word">w<');
    const shelf = draw('shelf', {
      title: 'Shelf',
      entries: [{ id: 'x', title: { light: 'L', dark: 'D' }, light: 'l.png', dark: 'd.png', date: '1 Jan' }],
    });
    expect(shelf).toContain('href="x/"');
    expect([...shelf.matchAll(/data-scheme="(\w+)"/g)].map((m) => m[1])).toEqual(['light', 'dark', 'light', 'dark']);
  });
});
