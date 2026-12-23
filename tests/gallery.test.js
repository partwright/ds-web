// The viewer's bar holds still between pictures: its caption box is three prose lines tall
// whatever it holds, clamped past that, and keeps its place when a picture has none.
import { compile } from 'svelte/compiler';
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = fs.readFileSync(new URL('../src/components/story/Gallery/Gallery.svelte', import.meta.url), 'utf8');
const css = compile(source, { generate: 'server', css: 'external' }).css?.code.replace(/:where\(\.svelte-\w+\)|\.svelte-\w+/g, '') ?? '';
/** @param {string} selector */
const rule = (selector) => css.match(new RegExp(`${selector.replace(/[.[\]'>]/g, '\\$&')}\\s*\\{([^}]*)\\}`))?.[1] ?? '';

describe('gallery bar', () => {
  it('sizes the caption to three lines and clamps it there', () => {
    const caption = rule('.ds-gallery__caption');
    expect(caption).toMatch(/height: calc\(3 \* var\(--ds-leading\) \* var\(--ds-size-base\)\)/);
    expect(caption).toMatch(/-webkit-line-clamp: 3/);
  });

  it('keeps an empty caption\'s place rather than collapsing the bar', () => {
    expect(rule('.ds-gallery__bar > .ds-gallery__caption[hidden]')).toMatch(/visibility: hidden/);
  });
});
