<script>
  import {
    Aside,
    Cols,
    Demo,
    DemoBars,
    DemoChips,
    DemoMatrix,
    DemoNote,
    DemoTitle,
    DemoReadout,
    DemoSlider,
    DemoStack,
    DemoSwitch,
    Diagram,
    Dialog,
    DialogEntry,
    Download,
    FileChip,
    Figure,
    Group,
    Figures,
    LiveFrame,
    Minutes,
    MoreLinks,
    Search,
    SearchHits,
    Section,
    SourceView,
    Table,
    Tree,
    defLink,
    LENGTHS,
  } from '../../src/components/index.js';
  import { escape } from '../../src/highlight/highlight.js';
  import diagram from '../fixtures/diagram.svg?raw';
  import pngSrc from '../fixtures/gradient.png?inline';
  import svgSrc from '../fixtures/squares.svg?inline';
  import { COPY } from '../fixtures/copy.js';


  /** @typedef {import('../../src/types.js').TreeRow} TreeRow */

  const svgBody = diagram.slice(diagram.indexOf('>') + 1, diagram.lastIndexOf('</svg>'));

  const source = [
    '"""Shapes the example\'s snippets link into."""',
    '',
    'from dataclasses import dataclass',
    '',
    'SCALE = 2',
    '',
    '',
    '@dataclass(frozen=True)',
    `class ${defLink('Square', 'shapes.py', 9)}:`,
    '    side: float',
    '',
    '    def area(self) -> float:',
    '        return self.side * self.side',
    '',
    '',
    `def scaled(square: ${defLink('Square', 'shapes.py', 9)}) -> Square:`,
    `    return Square(square.side * ${defLink('SCALE', 'shapes.py', 5)})`,
  ].map((line) => (line.includes('data-ds-open') ? line : escape(line)));

  /** @type {TreeRow[]} */
  const rows = [
    { name: 'run/', depth: 0 },
    { name: 'logs/', depth: 1 },
    {
      name: 'build.log',
      depth: 2,
      kind: 'log',
      size: '3 lines',
      why: 'What the run printed; nothing reads it.',
      sample: { text: 'scoring 3 shapes\nwrote areas.csv\nwrote manifest.json' },
    },
    { name: '... 12 more logs', depth: 2, muted: true },
    {
      name: 'manifest.json',
      depth: 1,
      kind: 'manifest',
      size: '1 KB',
      why: 'Written last, so its presence means the CSVs beside it are complete.',
      sample: { text: '{\n  "files": ["areas.csv"],\n  "unit": "cm",\n  "complete": true\n}' },
      open: 'manifest.json',
      default: true,
    },
    {
      name: 'areas.csv',
      depth: 1,
      kind: 'per shape',
      size: '3 rows',
      why: 'One row per shape and its area; the chart reads it back.',
      sample: {
        table: {
          head: ['shape', 'area', 'note'],
          rows: [
            ['square', '4', 'side two'],
            ['circle', '3.14159', 'radius one and a rather long n…'],
            ['triangle', '0.5', 'half a unit square'],
          ],
        },
      },
      open: 'areas.csv',
    },
  ];

  const readout = 'ball 3, paddle 5\nmove left\ncaught';
  const snippet = '<p>Rendered in a frame without scripts.</p>\n<button type="button">Themed</button>\n';
  const prompt = `# Example prompt\n\nYou answer in the reader's language.\nKeep a reply under 120 words unless asked for more.\n\n## Memory\n\nWhat the user told you in earlier chats, as a list.`;
</script>

{#snippet left()}
  <h3>A demo beside its prose</h3>
  <p>
    A demo is a function in the explainer's demo script, keyed by name; the page places it on a
    line of its own. The parts below are the controls every demo shares.
  </p>
  <MoreLinks links={[{ href: '#code', label: 'More: Code and files →' }]} />
{/snippet}

{#snippet right()}
  <Demo name="every-part">
    <DemoTitle>Demo: every part</DemoTitle>
    <DemoNote>Temperature reshapes the next word's odds.</DemoNote>
    <DemoChips chips={[{ label: 'Turn 1' }, { label: 'Turn 2', pressed: true }, { label: 'Turn 3' }]} />
    <DemoSlider label="Temperature" min={0.2} max={2} step={0.1} value={1} />
    <DemoSwitch label="Incognito chat" checked />
    <DemoBars
      bars={[
        { label: 'tea', share: 0.62 },
        { label: 'coffee', share: 0.27 },
        { label: 'water', share: 0.11 },
      ]}
    />
    <DemoStack
      rows={[
        {
          who: 'Before the chat',
          voice: 1,
          rows: [
            { who: 'System', text: 'You are a helpful assistant.', state: 'system' },
            { who: 'Settings', text: 'Answer in one line.', state: 'system' },
          ],
        },
        { who: 'You', text: 'What did I ask yesterday?', voice: 2 },
        { who: 'Model', text: 'Nothing I can see.', voice: 3 },
        { who: 'Tool', text: 'search("yesterday")', voice: 4 },
        { who: 'Memory', text: 'Off in an incognito chat.', state: 'off' },
      ]}
    />
    <DemoReadout text={readout} />
    <DemoMatrix
      head={['b0', 'b1', 'b2']}
      rows={[
        { label: 'R', cells: [{ value: '1' }, { value: '-1', changed: true }, { value: '0' }] },
        { label: 'L', cells: [{ value: '-1' }, { value: '1' }, { value: '0' }] },
      ]}
    />
  </Demo>
{/snippet}

{#snippet prose()}
  <p>
    A section is a page of an explainer. The overview's subsections are numbered steps; this one
    sets its measure from the theme.
  </p>
  <Minutes minutes={4} />
  <h3>Two columns</h3>
  <Cols columns={[left, right]} />
  <Demo name="ruled" ruled>
    <DemoTitle>Demo: ruled</DemoTitle>
    <DemoNote>A ruled demo is a section of the sheet, set off by a rule.</DemoNote>
    <DemoChips chips={[{ label: 'Play', pressed: true }, { label: 'Broken' }]} />
  </Demo>
{/snippet}

{#snippet figures()}
  <h3>A table</h3>
  <Table
    head={['Link', 'Opens', 'Why']}
    rows={[
      ['<code>areas.csv</code>', 'a table', 'a chip names a key of the explainer\'s files'],
      ['<code>shapes.py</code>', 'numbered source', 'the same highlighter as the snippets'],
      ['<code>Square</code>', 'one line, marked', 'a code link names its definition'],
    ]}
  />
  <Table
    head={['Section', 'Affects', 'Why it is there']}
    labels="all"
    rows={[
      ['<code>memory</code>', 'every reply', 'what the user said in earlier chats, kept as a list'],
      ['<code>style</code>', 'tone and length', 'the owner reads replies on a phone, so short wins'],
    ]}
  />
  <Table
    head={['Word', 'Means']}
    labels="all"
    rows={[
      ['Token', 'a piece of text the model works with; on a phone the pair is one line'],
      ['Weights', 'the numbers the training left behind'],
    ]}
  />
  <h3>Three lengths</h3>
  <Table
    head={['Length', 'Word', 'Means']}
    labels="all"
    rows={LENGTHS.map((l) => [l, escape(COPY.term[l]), escape(COPY.means[l])])}
  />
  <h3>A diagram</h3>
  <Diagram
    svg={svgBody}
    viewBox="0 0 560 190"
    width={560}
    label="Pages and demos in, one file out."
    caption="Pages and demos in, one file out."
  />
  <h3>Figures</h3>
  <Figures row>
    <Figure src={pngSrc} alt="A gradient" caption="A PNG, inlined as a data URI." />
    <Figure src={svgSrc} alt="Two squares" caption="An SVG beside it, in a row." svg />
  </Figures>
  <Figures>
    <Figure src={svgSrc} alt="Two squares at full measure" svg />
  </Figures>
  <h3>Live HTML</h3>
  <LiveFrame code={snippet} />
{/snippet}

{#snippet files()}
  <h3>A folder tree</h3>
  <p>
    Click a row or Tab to it: the preview beside it changes, and a bold row's name opens the file,
    as <FileChip name="manifest.json" /> here does. A chip opens a table too: <FileChip
      name="areas.csv"
    />; a code link opens its line: <FileChip name="shapes.py" />, or the
    <FileChip name="notes" entry="notes.md" code={false} />.
  </p>
  <Tree name="run" {rows} />
  <h3>A file to save</h3>
  <Download name="prompt.md" text={prompt} label="Save prompt.md" />
{/snippet}

<Group id="reading-sections" title="Sections and demos" note="An explainer's pages: a numbered overview at the theme's measure, columns, and the parts every demo shares.">
  <Section
    id="overview"
    title="What the reading area draws"
    overview
    measure="theme"
    lede="Every reading component once, so a change to one shows here first."
    children={prose}
  />
</Group>

<Group id="reading-figures" title="Tables, figures and diagrams" note="What a section shows besides its prose; a table's cells in three lengths, a phone turning each row into a card.">
  <Section id="figures" title="Tables, figures and diagrams" children={figures} />
</Group>

<Group id="reading-files" title="Files and code" note="A run's folder tree, the chips that open its files, numbered source, an aside and a file to save.">
  <Section id="files" title="Files" children={files} />
  <Section id="code" title="Code and files">
    <p>A plain section: no numbers, the wide measure.</p>
    <h3>Source</h3>
    <SourceView lines={source} target={9} />
    <h3>An aside</h3>
    <Aside
      entry="history"
      summary="The kit began as a Python renderer and became this pipeline. The dialect survived the move."
    />
    <MoreLinks
      links={[
        { href: '#overview', label: 'More: the overview →' },
        { href: '#reading', label: 'More: this page →' },
      ]}
    />
  </Section>
</Group>

<Group id="reading-search" title="Search and dialog" note="The search field and its hits, and the one dialog every chip, code link and aside opens.">
  <Section id="search" title="Search">
    <p>
      <Search label="Search" placeholder="A word or a phrase" none="Nothing found" more="{'{n}'} more" top={3} />
      opens a field in the dialog; search.js draws hits per group, the match marked, as below.
    </p>
    <SearchHits
      label="Code and files"
      hits={[
        { before: 'The ', match: 'kit', after: ' began as a Python renderer' },
        { before: '…where the ', match: 'kit', after: ' came from' },
      ]}
      more="2 more"
      none="Nothing found"
      found="A line a hit landed on, outlined for a moment."
    />
  </Section>
  <Dialog close="Close">
    <DialogEntry key="manifest.json"
      ><SourceView
        plain
        lines={['{', '  "files": ["areas.csv"],', '  "unit": "cm",', '  "complete": true', '}'].map(escape)}
      /></DialogEntry
    >
    <DialogEntry key="areas.csv"
      ><Table
        head={['shape', 'area', 'note']}
        rows={[
          ['square', '4', 'side two'],
          ['circle', '3.14159', 'radius one and a rather long note that the preview cuts'],
          ['triangle', '0.5', 'half a unit square'],
        ]}
        compact
      /></DialogEntry
    >
    <DialogEntry key="shapes.py"><SourceView lines={source} /></DialogEntry>
    <DialogEntry key="history" title="Where the kit came from" page>
      <Section bare>
        <p>A wide entry is a page behind a button: nearly the whole screen, its bar held on top.</p>
        <h3>What moved</h3>
        <p>The section's own type and measure, which <code>bare</code> keeps without its title.</p>
      </Section>
    </DialogEntry>
    <DialogEntry key="notes.md" title="notes.md" doc>
      <h2>Notes</h2>
      <p>A Markdown file opens rendered, its blocks spaced as prose.</p>
      <p>The second paragraph shows the spacing.</p>
    </DialogEntry>
  </Dialog>
</Group>
