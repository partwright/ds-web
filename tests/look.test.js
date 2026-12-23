// Rules of the style read off the component sheets: what no type or lint checks and only an eye
// would catch, in a theme nobody had open.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const files = [
  path.join(src, 'css', 'reset.css'),
  ...fs.readdirSync(path.join(src, 'components'), { recursive: true }).map(String).filter((f) => f.endsWith('.svelte')).map((f) => path.join(src, 'components', f)),
];

/** Every innermost rule of every sheet: its file, selector and body. */
const rules = files.flatMap((file) => {
  const text = fs.readFileSync(file, 'utf8');
  const css = (file.endsWith('.css') ? text : (/<style>(.*)<\/style>/s.exec(text)?.[1] ?? '')).replace(/\/\*.*?\*\//gs, '');
  return [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)].map(([, on, body]) => ({ name: path.basename(file), on: on.trim().replace(/\s+/g, ' '), body }));
});
/**
 * @param {RegExp} look
 * @returns {string[]} the selectors whose body matches
 */
const wearing = (look) => rules.filter(({ body }) => look.test(body)).map(({ name, on }) => `${name}: ${on}`);

describe('ink', () => {
  it('keeps faint for marks: what has to be read is muted, at 4.5:1', () => {
    expect(wearing(/var\(--ds-faint\)/).sort()).toEqual([
      'Fold.svelte: .ds-fold__summary::marker',
      'Hint.svelte: .ds-hint__mark',
      'Section.svelte: .ds-section--overview :global(h3)::before',
      'Tabs.svelte: .ds-tabs__numeral',
    ]);
  });
});

/**
 * @param {string} name a component's file
 * @param {string} on its selector, spaces collapsed
 * @returns {string} the body of that rule
 */
const body = (name, on) => {
  const found = rules.filter((rule) => rule.name === name && rule.on === on);
  expect(found, `${name}: ${on}`).not.toEqual([]);
  return found.map((rule) => rule.body).join('\n');
};

describe('the masthead', () => {
  it('gives a field on it the band\'s ink: the page\'s inks are not measured against a band', () => {
    expect(body('Masthead.svelte', '.ds-masthead :global(.ds-field__label)').trim()).toBe('color: inherit;');
  });
});

describe('the accent', () => {
  it('fills no choice: what is pressed or current is bold with a bar, in ink', () => {
    const chosen = rules.filter(({ on }) => /aria-(pressed|current|selected)|is-selected/.test(on));
    expect(chosen.length).toBeGreaterThan(0);
    for (const rule of chosen) expect(rule.body, rule.on).not.toMatch(/(background|--tag-\w+): var\(--ds-accent/);
    const on = '.ds-tag:where(a, button):where([aria-pressed="true"], [aria-current="page"])';
    const chip = '.ds-demo__chips > button[aria-pressed="true"]';
    // A stroke and a box laid over: neither has a size of its own in the row.
    expect(body('Tag.svelte', `${on}, ${chip}`).trim()).toBe('-webkit-text-stroke: 0.04em currentcolor;');
    expect(body('Tabs.svelte', ".ds-tabs__tab[aria-current='page']")).toMatch(/-webkit-text-stroke: 0.04em currentcolor/);
    expect(body('Tag.svelte', `${on}::before, ${chip}::before`)).toMatch(/position: absolute;[^]*border-block-end:/);
  });
});

describe('a focused field', () => {
  const field = ':not([type="checkbox"], [type="radio"], [type="range"]):focus';

  it('has an ink edge twice the hairline, drawn inwards over its own', () => {
    expect(body('reset.css', `:is(input, textarea, select)${field}`)).toMatch(
      /outline: calc\(2 \* var\(--ds-hairline\)\) solid currentcolor;\s*outline-offset: calc\(-2 \* var\(--ds-hairline\)\);/,
    );
    expect(body('reset.css', `:is(input, textarea, select)[aria-invalid="true"]${field}`).trim()).toBe('outline-color: var(--ds-danger);');
  });

  it('is drawn by that rule alone: no component has its own', () => {
    expect(rules.filter(({ name, on }) => name !== 'reset.css' && /(input|textarea|select)\S*:focus/.test(on)).map(({ on }) => on)).toEqual([]);
  });
});

describe('links', () => {
  it('are underlined at rest, but for a box or a tab, which say it another way', () => {
    expect(wearing(/text-decoration: none/).filter((on) => !/:hover/.test(on)).sort()).toEqual([
      'Panel.svelte: .ds-panel--action',
      'Search.svelte: .ds-search__hit',
      'Tabs.svelte: .ds-tabs__tab',
      'Tag.svelte: a.ds-tag, button.ds-tag, .ds-demo__chips > button',
    ]);
  });
});
