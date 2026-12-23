// The render path without the built dist: components through svelte/server, as ssr.js does.
import fs from 'node:fs';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Code from '../src/components/core/Code/Code.svelte';
import Tag, { TONES } from '../src/components/core/Tag/Tag.svelte';

/** @param {string} html */
const markup = (html) => html.replace(/<!--.*?-->/g, '');

describe('Tag', () => {
  /**
   * @param {Record<string, unknown>} props
   * @param {string} text
   */
  const draw = (props, text = 'x') =>
    markup(render(Tag, { props: { ...props, children: createRawSnippet(() => ({ render: () => text })) } }).body);

  it('is a span by default, a link with href, a button when asked', () => {
    // Unscoped, so no hash: a demo's runtime chips wear the same rules.
    expect(draw({})).toBe('<span class="ds-tag">x</span>');
    expect(draw({ href: '#' })).toBe('<a class="ds-tag" href="#">x</a>');
    expect(draw({ button: true })).toBe('<button class="ds-tag" type="button">x</button>');
  });

  it('wears the tone as a modifier', () => {
    for (const tone of TONES) expect(draw({ tone })).toBe(`<span class="ds-tag ds-tag--${tone}">x</span>`);
  });

  it('gives a button its role as a colour, the main action the one fill', () => {
    expect(draw({ button: true, tone: 'primary' })).toBe('<button class="ds-tag ds-tag--primary" type="button">x</button>');
    const source = fs.readFileSync(new URL('../src/components/core/Tag/Tag.svelte', import.meta.url), 'utf8');
    const filled = [...source.matchAll(/([^{};/]+)\{([^{}]*--tag-ground: var\(--ds-text\)[^{}]*)\}/g)];
    expect(filled.map(([, on]) => on.trim())).toEqual(['.ds-tag--primary:where(a, button)']);
    // A status cannot be one.
    expect(TONES).not.toContain('primary');
  });

  it('boxes only what acts, and squares only what does not', () => {
    const source = fs.readFileSync(new URL('../src/components/core/Tag/Tag.svelte', import.meta.url), 'utf8');
    const rules = [...source.replace(/\/\*.*?\*\//gs, '').matchAll(/([^{};]+)\{([^{}]*)\}/g)].map(([, on, body]) => ({ on: on.trim(), body }));
    const wearing = (/** @type {RegExp} */ look) => rules.filter(({ body }) => look.test(body)).map(({ on }) => on);
    const status = '.ds-tag:where(:not(a, button))';
    expect(wearing(/text-transform: uppercase|border: var/)).toEqual(['.ds-tag:where(a, button),\n    .ds-demo__chips > button']);
    expect(wearing(/content: ""/)).toEqual([
      `${status}::before`,
      // Not a square: the bar of a choice.
      expect.stringContaining('[aria-current="page"])::before'),
    ]);
    // A block behind what needs someone, and behind no other state.
    expect(wearing(/-tint\)/)).toEqual(['warn', 'danger'].map((tone) => status.replace('.ds-tag', `.ds-tag--${tone}`)));
    // Four tones, four fills; neutral is the bare square.
    const fills = TONES.map((tone) => rules.find(({ on }) => on === `${status.replace('.ds-tag', `.ds-tag--${tone}`)}::before`)?.body.trim());
    expect(fills).not.toContain(undefined);
    expect(new Set(fills).size).toBe(TONES.length);
  });

  it('passes every other attribute to the element', () => {
    expect(draw({ href: 'data:,x', download: 'x.txt', 'data-k': 'v' })).toBe(
      '<a download="x.txt" data-k="v" class="ds-tag" href="data:,x">x</a>',
    );
    expect(draw({ button: true, 'aria-pressed': 'true' })).toContain('aria-pressed="true"');
  });
});

describe('Code', () => {
  /** @param {Record<string, unknown>} props */
  const draw = (props) => markup(render(Code, { props }).body).replace(/ svelte-\w+/g, '');

  it('keeps a block\'s lines unless asked to wrap them', () => {
    expect(draw({ block: true, text: 'a < b' })).toBe('<pre class="ds-code"><code>a &lt; b</code></pre>');
    expect(draw({ block: true, wrap: true, text: 'x' })).toBe('<pre class="ds-code ds-code--wrap"><code>x</code></pre>');
  });

  it('draws a caller\'s own lines in place of the text', () => {
    const children = createRawSnippet(() => ({ render: () => '<span>1</span>' }));
    expect(draw({ block: true, children })).toBe('<pre class="ds-code"><code><span>1</span></code></pre>');
  });
});
