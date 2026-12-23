// The reading components' logic: tree guides from depths, table labels, source numbering.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { GUIDES, guides } from '../src/components/reading/Tree/guides.js';
import Table from '../src/components/reading/Table/Table.svelte';
import SourceView from '../src/components/reading/SourceView/SourceView.svelte';
import Tree from '../src/components/reading/Tree/Tree.svelte';
import { defLink } from '../src/components/reading/SourceView/def.js';

/** @param {string} html */
const markup = (html) =>
  html
    .replace(/<!--.*?-->/g, '')
    .replace(/ class="svelte-\w+"/g, '')
    .replace(/ svelte-\w+/g, '');

describe('tree guides', () => {
  const rows = [{ depth: 0 }, { depth: 1 }, { depth: 2 }, { depth: 2 }, { depth: 1 }, { depth: 1 }];

  it('runs a line on wherever a level has more rows', () => {
    expect(rows.map((_, i) => guides(rows, i))).toEqual([
      [],
      [GUIDES.TEE],
      [GUIDES.PIPE, GUIDES.TEE],
      [GUIDES.PIPE, GUIDES.END],
      [GUIDES.TEE],
      [GUIDES.END],
    ]);
  });

  it('draws nothing below a level that has ended', () => {
    const last = [{ depth: 0 }, { depth: 1 }, { depth: 2 }];
    expect(guides(last, 2)).toEqual([GUIDES.NONE, GUIDES.END]);
  });
});

describe('Table', () => {
  it('labels every cell with its head, for the phone stack', () => {
    const { body } = render(Table, { props: { head: ['A', 'B'], rows: [['<code>x</code>', 'y']] } });
    expect(markup(body)).toContain('<td data-label="A"><code>x</code></td><td data-label="B">y</td>');
    expect(markup(body)).toContain('class="ds-table ds-table--labels ds-table--pair"');
  });

  it('marks two columns a pair, which a phone sets on one line', () => {
    const three = render(Table, { props: { head: ['A', 'B', 'C'], rows: [['x', 'y', 'z']] } }).body;
    expect(markup(three)).not.toContain('ds-table--pair');
    const compact = render(Table, { props: { head: ['A', 'B'], rows: [['x', 'y']], compact: true } }).body;
    expect(markup(compact)).not.toContain('ds-table--pair');
  });

  it('wraps every column with labels all, and drops labels when compact', () => {
    const all = render(Table, { props: { head: ['A'], rows: [['x']], labels: 'all' } }).body;
    expect(markup(all)).toContain('class="ds-table"');
    const compact = render(Table, { props: { head: ['A'], rows: [['x']], compact: true } }).body;
    expect(markup(compact)).toContain('class="ds-table ds-table--compact"');
    expect(compact).not.toContain('data-label');
  });
});

describe('SourceView', () => {
  it('numbers lines from first and marks the target', () => {
    const { body } = render(SourceView, { props: { lines: ['a', 'b'], first: 9, target: 10 } });
    const html = markup(body);
    expect(html).toContain('<span class="ds-source-view__line" data-n="9">a</span>\n');
    expect(html).toContain('<span class="ds-source-view__line is-target" data-n="10">b</span>');
  });

  it('writes a code link that names its entry and line', () => {
    expect(defLink('A<B', 'x.py', 3)).toBe(
      '<a class="ds-def" role="button" tabindex="0" data-ds-open="x.py" data-ds-line="3">A&lt;B</a>',
    );
  });
});

describe('Tree', () => {
  it('makes only sampled rows focusable and previews them', () => {
    const rows = [
      { name: 'run/', depth: 0 },
      { name: 'a.txt', depth: 1, sample: { text: 'hi' }, default: true, open: 'a.txt' },
    ];
    const html = markup(render(Tree, { props: { name: 't', rows } }).body);
    expect(html.match(/<li[^>]*tabindex="0"/g)?.length).toBe(1);
    expect(html).toContain('class="ds-tree__row is-dir"');
    expect(html).toContain('class="ds-tree__row is-read is-default" data-i="1" tabindex="0"');
    expect(html).toContain('<div class="ds-tree__pv is-default" data-i="1">');
    expect(html).toContain('data-ds-open="a.txt"');
  });
});
