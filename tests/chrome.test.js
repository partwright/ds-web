// The chrome's logic and markup contracts the client modules key on, rendered as ssr.js does.
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import {
  CountBand,
  Door,
  emphasis,
  LabelCard,
  Masthead,
  roman,
  SchemeSwitch,
  Tabs,
} from '../src/components/chrome/index.js';

/** @param {string} html */
const markup = (html) => html.replace(/<!--.*?-->/g, '').replace(/ class="svelte-\w+"/g, '').replace(/ svelte-\w+/g, '');

/**
 * @template {Record<string, unknown>} P
 * @param {import('svelte').Component<P>} component
 * @param {P} props
 */
const draw = (component, props) => markup(render(component, { props }).body);

describe('roman', () => {
  it('numbers sections the way sheet.py listed them', () => {
    const want = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    expect(want.map((_, i) => roman(i + 1))).toEqual(want);
    expect(roman(49)).toBe('XLIX');
  });
});

describe('emphasis', () => {
  it('splits starred runs and keeps an unpaired asterisk', () => {
    expect(emphasis('a *b* c')).toEqual([
      { text: 'a ', em: false },
      { text: 'b', em: true },
      { text: ' c', em: false },
    ]);
    expect(emphasis('5 * 3')).toEqual([{ text: '5 * 3', em: false }]);
  });
});

describe('Tabs', () => {
  const tabs = [
    { id: 'one', label: 'One' },
    { id: 'two', label: 'Two & more' },
  ];

  it('links each tab to its panel and marks the current one', () => {
    const html = draw(Tabs, { tabs, label: 'Parts', current: 1 });
    expect(html).toContain('data-ds-tabs');
    expect(html).toContain('href="#/one" data-ds-tab="one" data-ds-place="I · One"');
    expect(html).toMatch(/data-ds-tab="two" data-ds-place="II · Two &amp; more" aria-current="page"/);
    expect(html.match(/aria-current/g)?.length).toBe(1);
  });

  it('draws a nested strip as chips, unnumbered', () => {
    const html = draw(Tabs, { tabs, label: 'Inside', nested: true });
    expect(html).toMatch(/<a[^>]*class="ds-tag"[^>]*>One<\/a>/);
    expect(html).toMatch(/data-ds-tab="one"[^>]*aria-current="page"|aria-current="page"[^>]*data-ds-tab="one"/);
    expect(html).not.toContain('ds-tabs__numeral');
  });
});

describe('Masthead', () => {
  it('holds three slots, blank ones hidden but kept', () => {
    const end = createRawSnippet(() => ({ render: () => '<b>switch</b>' }));
    const html = draw(Masthead, { start: 'partwright', end });
    expect(html.match(/class="ds-masthead__slot/g)?.length).toBe(3);
    expect(html).toContain('class="ds-masthead__slot ds-masthead__slot--blank"');
    expect(html).toContain('<b>switch</b>');
  });
});

describe('CountBand', () => {
  it('leaves the place to the tabs script', () => {
    expect(draw(CountBand, { start: '3 parts', place: true })).toContain('<span data-ds-tabs-place=""></span>');
  });
});

describe('SchemeSwitch', () => {
  it('offers the document’s schemes in order, hidden until the script binds it', () => {
    const html = draw(SchemeSwitch, { schemes: ['auto', 'white', 'black'], labels: { auto: 'Auto' } });
    expect(html).toMatch(/^<label class="ds-scheme-switch" hidden="">/);
    expect([...html.matchAll(/<option value="(\w+)">(\w+)</g)].map((m) => [m[1], m[2]])).toEqual([
      ['auto', 'Auto'],
      ['white', 'white'],
      ['black', 'black'],
    ]);
  });
});

describe('Door', () => {
  it('is a page by default and a hidden escape overlay when asked', () => {
    expect(draw(Door, { word: 'boo', label: 'x' })).not.toContain('hidden');
    expect(draw(Door, { word: 'boo', label: 'x', overlay: true })).toMatch(/data-ds-door="escape".*hidden/);
  });
});

describe('LabelCard', () => {
  it('links the name, tags an archived work and emphasises starred text', () => {
    const html = draw(LabelCard, { name: 'n', medium: 'm', what: 'a *b*', href: '/n', archived: true });
    expect(html).toContain('<a class="ds-label-card__link" href="/n">n</a><span class="ds-tag">archived</span>');
    expect(html).toContain('a <em>b</em>');
  });
});
