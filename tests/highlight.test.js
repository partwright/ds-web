// highlight.py's self-test, case for case.
import { describe, expect, it } from 'vitest';
import { block, highlight, languages } from '../src/highlight/highlight.js';

/** @param {string} out */
const stripSpans = (out) => out.replace(/<span class="ds-hl--[a-z]+">|<\/span>/g, '');
/** @param {string} text */
const unescape = (text) =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&');

describe('highlight', () => {
  /** @type {Array<[string, string, string[]]>} */
  const cases = [
    ['python', "def f(x):  # go\n    return 'a' + 1", ['keyword', 'name', 'comment', 'string', 'number']],
    ['javascript', 'const x = `a`; // c', ['keyword', 'string', 'comment']],
    ['shell', 'for f in *; do echo "$f"; done  # loop', ['keyword', 'string', 'comment']],
    ['go', "func f() error { return fmt.Errorf(`x`, 'a', 1) } // c", ['keyword', 'name', 'string', 'number', 'comment']],
    [
      'css',
      '@media (max-width: 34rem) { .a > p { color: var(--x); margin: 0 1rem; } } /* c */ a::after { content: "x" !important; }',
      ['keyword', 'name', 'number', 'comment', 'string', 'punct'],
    ],
    [
      'html',
      '<!-- c --><p class="a" hidden>t &amp; <b>u</b></p><style>.x { color: red; }</style>',
      ['comment', 'keyword', 'name', 'string', 'punct'],
    ],
  ];

  it.each(cases)('%s paints every expected role and escapes markup', (language, source, expected) => {
    const out = highlight(source, language);
    for (const kind of expected) expect(out).toContain(`ds-hl--${kind}`);
    expect(stripSpans(out).replace(/&lt;/g, '')).not.toContain('<');
  });

  it.each([
    ['css', 'a{b:c}@media x{y{z:1px}}/* open'],
    ['html', "<a b='c' d=e f>x</a><style>p{q:r}</style><!-- open"],
  ])('%s round-trips its input, spans aside', (language, source) => {
    expect(unescape(stripSpans(highlight(source, language)))).toBe(source);
  });

  it('hands a <style> block to the css scanner', () => {
    expect(highlight('<style>.x { color: red; }</style>', 'html')).toContain(
      '<span class="ds-hl--name">color</span>',
    );
  });

  it('degrades an unknown language rather than raising', () => {
    expect(highlight('x = 42', 'brainfuck')).toContain('ds-hl--number');
  });

  it('knows seven languages', () => {
    expect(languages()).toEqual(['css', 'go', 'html', 'javascript', 'python', 'shell', 'toml']);
  });

  it('wraps a block in pre.ds-code naming the language', () => {
    expect(block('x', 'py')).toBe('<pre class="ds-code" data-language="py"><code>x</code></pre>');
  });

  it('calls are names, bare words are not', () => {
    expect(highlight('f(x)', 'python')).toBe('<span class="ds-hl--name">f</span><span class="ds-hl--punct">(</span>x<span class="ds-hl--punct">)</span>');
  });
});
