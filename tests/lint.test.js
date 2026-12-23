// The consumer lint: ds-demo__ parts pass in the demos file only; allowed sheets meet the style rules.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { lint, lintSheets } from '../src/lint/consumer.js';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-lint-'));
afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

/**
 * @param {string} name
 * @param {string} text
 */
const write = (name, text) => {
  fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
  fs.writeFileSync(path.join(root, name), text);
};

write('web/app.js', ['`<div class="ds-demo__chips">`', '`<pre class="ds-demo__readout ds-tag">`', "el.style.setProperty('--ds-gap', '0')"].join('\n'));
write('web/other.js', '`<div class="ds-demo__chips">`\n');

describe('ds lint demos', () => {
  it('passes ds-demo__ parts in the demos file only, and every other rule still holds there', () => {
    expect(lint(['web'], { demos: 'web/app.js', cwd: root })).toEqual([
      'web/app.js:2: writes a ds- class - a demo script names only ds-demo__ parts',
      'web/app.js:3: --ds- property - only components read tokens',
      'web/other.js:1: writes a ds- class - compose the component instead',
    ]);
  });

  it('allows no part without a demos file', () => {
    expect(lint(['web'], { cwd: root })).toHaveLength(4);
  });
});

describe('ds lint sheets', () => {
  write('sheets/demo.css', ['.board { color: var(--ds-text); }', '.ds-tag { color: var(--ds-text); }', '.board { color: #fff; }', ':root { --ds-accent: var(--ds-text); }', ''].join('\n'));
  write('src/fonts.css', ["@font-face { font-family: 'Face'; src: url('/f.woff2'); }", ":root { --ds-font-sans: 'Face', sans-serif; }", ''].join('\n'));

  it("holds an allowed sheet to the system's rules and the consumer's", async () => {
    const problems = await lintSheets({ allow: ['sheets/demo.css', 'src/fonts.css', 'src/missing.css'], cwd: root });
    expect(problems.map((p) => p.split(' ')[0])).toEqual(['sheets/demo.css:2:', 'sheets/demo.css:3:', 'sheets/demo.css:4:']);
    expect(problems.join('\n')).toMatch(/color-no-hex/);
    expect(problems.join('\n')).toMatch(/--ds-accent/);
  });
});
