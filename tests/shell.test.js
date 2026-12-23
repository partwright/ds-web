// The full page's document: every part inlined by default, linked where `links` names it.
import { describe, expect, it } from 'vitest';
import { shell } from '../src/render/shell.js';

const sheets = { theme: ':root{--t:1}', fonts: '@font-face{}', css: '.ds-x{}' };
/** @param {Record<string, unknown>} over */
const page = (over = {}) =>
  shell({ title: 'T', lang: 'en', head: '', body: '<main></main>', sheets, ds: '/* ds */', own: '', links: {}, extra: '', ...over });

describe('shell', () => {
  it('inlines every part and runs the scheme before the first paint', () => {
    const html = page();
    expect(html).toContain(`<style>\n${sheets.theme}\n${sheets.fonts}\n${sheets.css}</style>`);
    expect(html).toContain('<script type="module">\n/* ds */</script>');
    expect(html.indexOf('dsScheme')).toBeLessThan(html.indexOf('<style>'));
    expect(html).not.toContain('<link rel="stylesheet"');
  });

  it('links the parts it is given, stores a part through a function, and inlines the rest', () => {
    /** @type {Record<string, string>} */
    const stored = {};
    const html = page({
      links: { theme: '/t.css', css: (/** @type {string} */ text) => ((stored.css = text), '/c.1.css'), js: '/ds.2.js' },
      own: 'mountDemos({});\n',
    });
    expect(stored.css).toBe(sheets.css);
    expect(html).toContain(`<style>\n${sheets.fonts}</style>\n<link rel="stylesheet" href="/t.css" />\n<link rel="stylesheet" href="/c.1.css" />`);
    expect(html).toContain('<script type="module" src="/ds.2.js"></script>\n</head>');
    expect(html).toContain('<script type="module">\nimport { mountDemos } from "/ds.2.js";\nmountDemos({});\n</script>');
    expect(html).not.toContain('/* ds */');
  });

  it('puts the caller\'s head tags after the system\'s', () => {
    const html = page({ head: '<meta name="x" />', extra: '<meta name="robots" content="noindex" />' });
    expect(html).toContain('<meta name="x" /><meta name="robots" content="noindex" /></head>');
  });
});
