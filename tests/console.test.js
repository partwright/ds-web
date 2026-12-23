// The console template: a document in, the board, the form and the folds out, with the
// attributes refresh.js keys on.
import fs from 'node:fs';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { TEMPLATES } from '../src/templates/index.js';

const DOC = JSON.parse(fs.readFileSync(new URL('../examples/console/console.json', import.meta.url), 'utf8'));
const template = TEMPLATES.console;
/** @param {unknown} doc */
const draw = (doc) => render(template.component, { props: template.props(doc, {}) }).body.replace(/<!--.*?-->/gs, '');

describe('console', () => {
  it('marks the board, the notice and a live fold for rereading, and leaves the form alone', () => {
    const html = draw(DOC);
    expect([...html.matchAll(/data-ds-refresh="([^"]+)" data-ds-every="5"/g)].map((m) => m[1])).toEqual(['readouts', 'notice', 'log']);
    expect(html).not.toMatch(/data-ds-refresh="about"/);
  });

  it('draws once without a refresh interval', () => {
    expect(draw({ ...DOC, refresh: 0 })).not.toMatch(/data-ds-every/);
  });

  it('draws each knob with its control and posts the form to the caller', () => {
    const html = draw(DOC);
    expect(html).toMatch(/<form class="ds-knobs[^"]*" method="post" action="\/knobs">/);
    expect(html).toMatch(/<input class="ds-input[^"]*" type="number" name="limit" value="14" min="1" max="40"/);
    expect(html).toMatch(/<input class="ds-check[^"]*" type="checkbox" name="auto" checked/);
    expect(html).toMatch(/<option value="eco" selected/);
    expect(html).toMatch(/<textarea class="ds-textarea[^"]*" name="notes" placeholder="Nothing noted." rows="3">/);
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*>Save and restart<\/button>/);
  });

  it('fills the one button the page is about, and no fold\'s', () => {
    const form = { action: '/x', submit: 'Send' };
    const filled = (/** @type {unknown} */ doc) => [...draw(doc).matchAll(/ds-tag--primary[^>]*>([^<]*)</g)].map((m) => m[1]);
    expect(filled(DOC)).toEqual(['Save and restart']);
    expect(filled({ title: 'x', readouts: [], folds: [{ id: 'f', title: 'F', blocks: [{ kind: 'form', form }] }] })).toEqual([]);
  });

  it('marks a value\'s tone with the tag\'s square, and leaves a plain value plain', () => {
    const rows = [['level', '71 %', 'ok'], ['leaks', 'none', 'danger'], ['firmware', '2.8.1']];
    const html = draw({ title: 'x', readouts: [{ title: 'a', rows }] });
    const values = [...html.matchAll(/<dd[^>]*>(.*?)<\/dd>/g)].map((m) => m[1]);
    expect(values).toEqual(['<span class="ds-tag ds-tag--ok">71 %</span>', '<span class="ds-tag ds-tag--danger">none</span>', '2.8.1']);
  });

  it('posts a readout tag and action from one form, a toggle saying whether it is held', () => {
    const html = draw(DOC);
    expect(html).toMatch(/<h2[^>]*><a href="\/controller">Controller<\/a><\/h2>/);
    expect(html).toMatch(/<form class="ds-readout__form[^"]*" method="post">/);
    expect(html).toMatch(/<button[^>]*formaction="\/pumps\/north"[^>]*aria-pressed="true"[^>]*type="submit"[^>]*>north<\/button>/);
    expect(html).toMatch(/<button[^>]*formaction="\/pumps\/south"[^>]*aria-pressed="false"/);
    expect(html).toMatch(/<span class="ds-tag ds-tag--danger">spare<\/span>/);
    expect(html).toMatch(/<button[^>]*formaction="\/pumps\/stop"[^>]*>Stop all<\/button>/);
    // A readout that only reports carries no form.
    expect(html.match(/ds-readout__form/g)).toHaveLength(2);
  });

  it('draws a list item on its line, its link, its value and a form of its own controls', () => {
    const html = draw(DOC);
    expect(html).toMatch(/<h3[^>]*>North field<\/h3>/);
    expect(html).toMatch(/<a href="\/valves\/main"[^>]*>Main<\/a>\s*<span class="ds-readout__note[^"]*">open since 09:14<\/span>/);
    expect(html).toMatch(/<form class="ds-readout__set[^"]*" method="post" action="\/valves\/main\/flow">\s*<select[^>]*name="flow"[^>]*data-ds-submit[^>]*>\s*<option value="">flow<\/option>/);
    expect(html).toMatch(/<button[^>]*formaction="\/valves\/main\/toggle"[^>]*aria-pressed="true"[^>]*>open<\/button>/);
    expect(html).toMatch(/<form class="ds-readout__set[^"]*" method="post" action="\/valves\/bypass\/toggle">/);
    expect(html).toMatch(/<span class="ds-readout__value[^"]*"><span class="ds-tag ds-tag--danger">stuck<\/span><\/span>/);
  });

  it('posts a prompt as one line of text', () => {
    expect(draw(DOC)).toMatch(/<form class="ds-readout__prompt[^"]*" method="post" action="\/valves\/say">\s*<input[^>]*type="text"[^>]*name="text"[^>]*placeholder="a command"/);
  });

  it('escapes a table cell: the caller passes text a person said', () => {
    expect(draw(DOC)).toContain('north pump &lt;on&gt;');
  });

  it('opens the folds the document opens', () => {
    const html = draw(DOC);
    expect(html).toMatch(/<details class="ds-fold[^"]*" id="log" open/);
    expect(html).toMatch(/<details class="ds-fold[^"]*" id="about">/);
  });

  it('takes busy for a state and a notice, not for a value', () => {
    const doc = { title: 'x', notice: { label: 'a', text: 'b', tone: 'busy' }, readouts: [{ title: 'a', state: { text: 'b', tone: 'busy' } }] };
    expect(draw(doc).match(/<span class="ds-tag ds-tag--busy">/g)).toHaveLength(2);
    const value = { title: 'x', readouts: [{ title: 'a', lists: [{ items: [{ text: 'b', value: 'c', tone: 'busy' }] }] }] };
    expect(() => draw(value)).toThrow(/items\[1\]\.tone: one of ok, warn, danger/);
  });

  it('puts each tab in a panel of its own, the first one open, with the notice above them', () => {
    const tab = { readouts: [{ title: 'a' }], folds: [{ id: 'raw', title: 'Raw', live: true, blocks: [{ kind: 'code', text: '{"a": "<b>"}', language: 'js' }] }] };
    const html = draw({ title: 'x', refresh: 5, notice: { label: 'saved', text: 'ok' }, tabs: [{ id: 'one', label: 'One', ...tab }, { id: 'two', label: 'Two', knobs: DOC.knobs }] });
    expect([...html.matchAll(/data-ds-tab="([^"]+)"/g)].map((m) => m[1])).toEqual(['one', 'two']);
    expect(html).toMatch(/<section id="one" aria-label="One">/);
    expect(html).toMatch(/<section id="two" aria-label="Two" hidden/);
    expect([...html.matchAll(/data-ds-refresh="([^"]+)"/g)].map((m) => m[1])).toEqual(['notice', 'readouts-one', 'raw']);
    expect(html).toMatch(/<pre class="ds-code[^"]*" data-language="js">/);
    expect(html).not.toContain('<b>');
  });

  it('sets a second strip under a tab\'s readouts, its first panel open, one level deep', () => {
    const inner = [{ id: 'a', label: 'A', knobs: DOC.knobs }, { id: 'b', label: 'B' }];
    const html = draw({ title: 'x', tabs: [{ id: 'one', label: 'One' }, { id: 'two', label: 'Two', readouts: [{ title: 'r' }], tabs: inner }] });
    expect(html).toMatch(/<section id="two" aria-label="Two" hidden[^>]* data-ds-tab-group/);
    expect(html.indexOf('ds-readout')).toBeLessThan(html.indexOf('ds-tabs--nested'));
    expect(html).toMatch(/<section id="a" aria-label="A">/);
    expect(html).toMatch(/<section id="b" aria-label="B" hidden/);
    const deep = { title: 'x', tabs: [{ id: 'one', label: 'One', knobs: DOC.knobs, tabs: inner }, { id: 'two', label: 'Two', tabs: [{ ...inner[1], tabs: inner }] }] };
    expect(() => draw(deep)).toThrow(/tabs\[1\]\.tabs: knobs and folds go inside an inner tab\n {2}tabs\[2\]\.tabs\[1\]\.tabs: two levels at most/);
  });

  it('refuses a document with both tabs and a deck of its own, and places a problem in its tab', () => {
    const doc = { title: 'x', readouts: [], tabs: [{ id: 'one', label: 'One', folds: [{ id: 'f', title: 'F', blocks: [{ kind: 'dial' }] }] }] };
    expect(() => draw(doc)).toThrow(/tabs: readouts, knobs and folds go inside a tab\n {2}tabs\[1\]\.folds\[1\]\.blocks\[1\]\.kind: one of table/);
  });

  it('draws a record in a narrow dialog of nested folds, each with its note and raw record', () => {
    const turn = { kind: 'fold', title: 'turn 1', note: '2 calls', raw: '{"a": 1}', rawLabel: 'raw', blocks: [{ kind: 'fold', title: 'tool', blocks: [{ kind: 'text', text: 'deep' }] }] };
    const html = draw({ title: 'x', readouts: [], close: 'Закрыть', dialogs: [{ key: 'rec', title: 'Record', open: true, blocks: [turn] }] });
    expect(html).toMatch(/<template data-ds-entry="rec" data-ds-title="Record"[^>]*data-ds-narrow=""[^>]*data-ds-open-now=""/);
    expect(html).toMatch(/aria-label="Закрыть"/);
    expect(html).toMatch(/<details class="ds-fold ds-fold--nested[^"]*">/);
    expect(html).toMatch(/data-ds-fold-raw[^>]*>raw<\/button>turn 1<span class="ds-fold__note[^"]*">2 calls<\/span>/);
    expect(html).toMatch(/<div class="ds-fold__raw[^"]*" hidden="">/);
    expect(html).toMatch(/>tool<[^]*deep/);
  });

  it('refuses a dialog without a key, a key twice, two opening with the page and a subfold without a title', () => {
    const bad = { title: 'x', readouts: [], dialogs: [{ key: 'a', open: true, blocks: [{ kind: 'fold', blocks: [] }] }, { key: 'a', open: true, blocks: [] }, { blocks: [] }] };
    expect(() => draw(bad)).toThrow(/dialogs\[1\]\.blocks\[1\]\.title: required[^]*dialogs\[2\]\.key: a twice[^]*dialogs\[3\]\.key: required[^]*one opens with the page/);
  });

  it('keeps an empty dialog on a page without dialogs, for a script to open an entry it fetched', () => {
    expect(draw({ title: 'x', readouts: [], close: 'Закрыть' })).toMatch(/<dialog[^>]*data-ds-dialog[^>]*>[^]*aria-label="Закрыть"/);
  });

  it('draws a list\'s pager as the consumer words it: links, the page shown, plain ends', () => {
    const pager = { label: 'Pages', links: [{ text: 'newer' }, { text: '2', current: true, href: '/?page=2' }, { text: 'older', href: '/?page=3' }] };
    const html = draw({ title: 'x', readouts: [{ title: 'a', lists: [{ items: [{ text: 'one' }], pager }] }] });
    expect(html).toMatch(/<nav class="ds-readout__pager[^"]*" aria-label="Pages">\s*<span[^>]*>newer<\/span>\s*<span aria-current="page"[^>]*>2<\/span>\s*<a href="\/\?page=3"[^>]*>older<\/a>\s*<\/nav>/);
    const bad = { title: 'x', readouts: [{ title: 'a', lists: [{ items: [], pager: { links: [{}] } }] }] };
    expect(() => draw(bad)).toThrow(/lists\[1\]\.pager\.label: required[^]*pager\.links\[1\]\.text: required/);
  });

  it('names what a document got wrong', () => {
    const bad = { title: 'x', readouts: [{ title: 'a', state: { text: 'b', tone: 'loud' }, actions: [{ label: 'go' }], lists: [{ items: [{ tone: 'loud' }] }] }], knobs: { action: '/', submit: 'go', groups: [{ knobs: [{ name: 'n', kind: 'dial' }] }] } };
    expect(() => draw(bad)).toThrow(/readouts\[1\]\.state\.tone: one of ok, busy, warn, danger\n {2}readouts\[1\]\.lists\[1\]\.items\[1\]\.text: required\n {2}readouts\[1\]\.lists\[1\]\.items\[1\]\.tone: one of ok, warn, danger\n {2}readouts\[1\]\.actions\[1\]\.action: required\n {2}knobs\.groups\[1\]\.knobs\[1\]\.kind: one of text/);
  });
});
