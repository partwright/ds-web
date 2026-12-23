<script>
  import {
    CountBand,
    Door,
    Group,
    LabelCard,
    Lengths,
    Play,
    Labels,
    Marks,
    Masthead,
    Opening,
    Page,
    Plate,
    Room,
    Rooms,
    SchemeSwitch,
    Tabs,
    LENGTHS,
  } from '../../src/components/index.js';
  import Chrome from '../../src/templates/Chrome/Chrome.svelte';
  import { COPY, TABS } from '../fixtures/copy.js';


  const SCHEMES = ['auto', 'white', 'black'];
  const chrome = [
    { id: 'frame-build', label: 'Build' },
    { id: 'frame-log', label: 'Log' },
  ];

  const groups = [
    {
      id: 'bots',
      label: 'bots',
      items: [
        {
          name: 'menufy',
          medium: 'Python, Telegram, vision model',
          what: 'A menu photo becomes translated, *priced* items.',
          href: '#menufy',
        },
        {
          name: 'botler',
          medium: 'Python package',
          what: 'The bots’ butler: shared libs, payments and a debug hub.',
          href: '#botler',
        },
        { name: 'cancel-capture', medium: 'Python, SQLite', what: 'An archive of prohibition signs.' },
      ],
    },
    {
      id: 'web',
      label: 'web',
      items: [
        { name: 'homepage', medium: 'Svelte, Caddy', what: 'The domain’s root page.', href: '#homepage' },
        { name: 'timeline', medium: 'TypeScript', what: 'A life-events timeline.', archived: true },
      ],
    },
    {
      id: 'explainers',
      label: 'explainers',
      items: [{ name: 'terminals', medium: 'Markdown, JS demos' }],
    },
    {
      id: 'lengths',
      label: 'three lengths',
      items: LENGTHS.map((l) => ({ name: COPY.name[l], medium: COPY.medium[l], what: COPY.what[l], href: '#chrome-pages' })),
    },
  ];
  const works = groups.reduce((n, g) => n + g.items.length, 0);

  const chapters = [
    { id: 'ptys', label: 'Ptys' },
    { id: 'escapes', label: 'Escape codes' },
    { id: 'editors', label: 'Line editors' },
    { id: 'multiplexers', label: 'Multiplexers' },
  ];

  const parts = [
    { id: 'overview', label: 'Overview' },
    { id: 'bytes', label: 'Bytes on the wire' },
    { id: 'shells', label: 'Shells' },
  ];
</script>

<Group id="chrome-bands" title="Bands" note="The full-width rows a page is framed by: the masthead, the plate, the opening and the count.">
  <section>
    <h3>Masthead and Plate</h3>
    <p>
      One three-slot band each; an empty slot keeps its column, so the centre stays centred. Below
      720px the middle slot goes.
    </p>
    <Masthead start="partwright" middle="an index of works">
      {#snippet end()}<SchemeSwitch schemes={SCHEMES} />{/snippet}
    </Masthead>
    <Masthead>
      {#snippet start()}<a href="#/chrome">left only, a link</a>{/snippet}
    </Masthead>
    <Plate start="Built in many repositories" />
    <p>Three lengths: the slots keep their columns, and a long one wraps inside its own.</p>
    <Lengths stack>
      {#snippet specimen(l)}
        <Masthead start={COPY.site[l]} middle={COPY.place[l]} end={COPY.tag[l]} />
        <Plate start={COPY.site[l]} middle={COPY.place[l]} end={COPY.button[l]} />
      {/snippet}
    </Lengths>
    <Plate middle="all models" end="next model">
      {#snippet start()}<a href="#prev" rel="prev">previous model</a>{/snippet}
    </Plate>
  </section>

  <section>
    <h3>Opening</h3>
    <p>The index's wordmark beside its standfirst, then the <code>title</code> variant a page wears.</p>
    <Opening
      wordmark="partwright"
      standfirst="Personal projects that have gone their separate repos."
      colophon="Every project owes the same four files."
    />
    <Opening title wordmark="Terminals from the bytes up" standfirst="What a pty is, and why it lies.">
      {#snippet colophon()}Works offline; <a href="#download">download the file</a>.{/snippet}
    </Opening>
    <Opening title held wordmark="A held title row" standfirst="The band below stays put across tabs." />
    <p>The title variant in three lengths: a long wordmark wraps on the display leading.</p>
    <Lengths stack>
      {#snippet specimen(l)}
        <Opening title wordmark={COPY.headline[l]} standfirst={COPY.standfirst[l]} colophon={COPY.hint[l]} />
      {/snippet}
    </Lengths>
  </section>

  <section>
    <h3>CountBand</h3>
    <p>The count over a strip; with <code>place</code> the tabs script writes the open tab there.</p>
    <CountBand start="3 sections" end="6 works" />
    <Lengths>
      {#snippet specimen(l)}
        <CountBand start={COPY.state[l]} end={COPY.tag[l]} />
      {/snippet}
    </Lengths>
  </section>
</Group>

<Group id="chrome-navigation" title="Navigation" note="How a reader moves between parts of one page: tabs, chips, the scheme switch and the rooms.">
  <section>
    <h3>Tabs</h3>
    <p>
      A tab is a link with a roman numeral; the open one carries <code>aria-current</code>.
    </p>
    <CountBand start="3 parts" place />
    <Play play="tabs">
    <Tabs label="Parts" tabs={parts}>
      {#snippet end()}<SchemeSwitch schemes={['auto', 'light', 'dark']} labels={{ auto: 'Auto' }} />{/snippet}
    </Tabs>
    </Play>
    <p>
      A <code>nested</code> strip is the second level inside a tab's panel: chips, the open one
      bold with a bar, so the two levels are two kinds of control.
    </p>
    <Play play="tabs">
      <Tabs nested label="Inside a part" tabs={parts} />
    </Play>
    {#each parts as part, i (part.id)}
      <div id={part.id} hidden={i !== 0}>
        <p>{part.label}: the panel whose id is the tab's.</p>
      </div>
    {/each}
    <p>Three lengths of label, each strip with its panels; play walks the tabs.</p>
    {#each LENGTHS as l (l)}
      <Play play="tabs">
        <Tabs label="Tabs, {l}" tabs={TABS[l]} />
        {#each TABS[l] as tab, i (tab.id)}
          <div id={tab.id} hidden={i !== 0}><p>{COPY.text[l]}</p></div>
        {/each}
      </Play>
    {/each}
  </section>

  <section>
    <h3>SchemeSwitch</h3>
    <p>The schemes come from the document; the first is the default and the choice is stored.</p>
    <SchemeSwitch schemes={SCHEMES} label="colour" />
  </section>

  <section>
    <h3>Rooms and Room</h3>
    <p>
      The index's galleries: every room in one grid cell, so the wall holds still when a tab is
      picked; a hidden room keeps its height. Below 720px a hidden room goes.
    </p>
    <Tabs label="Rooms" tabs={groups.map((g) => ({ id: `room-${g.id}`, label: g.label }))} />
    <Rooms>
      {#each groups as group, i (group.id)}
        <Room id="room-{group.id}" blurb="Things that answer a chat, and the {group.label} beside them." hidden={i !== 0}>
          <Labels>
            {#each group.items as item (item.name)}
              <LabelCard {...item} />
            {/each}
          </Labels>
        </Room>
      {/each}
    </Rooms>
  </section>
</Group>

<Group id="chrome-pages" title="Whole pages" note="The shell assembled: the index, a reading page, the site frame and the door.">
  <section>
    <h3>Page, Marks, Labels and LabelCard: the index</h3>
    <p>
      A <code>fixed</code> Page with Marks, Masthead, Opening, CountBand, Tabs, Labels and Plate.
      Labels are fixed rows with one hairline across the sheet per row and a tint under the
      pointer, which reaches into the gutter, so they only stand on a Page. A label may link, carry
      an archived tag or have no description. Press Escape twice for the Door overlay.
    </p>
    <Page fixed>
      <Marks />
      <Masthead start="partwright" middle="an index of works">
        {#snippet end()}<SchemeSwitch schemes={SCHEMES} />{/snippet}
      </Masthead>
      <Opening
        wordmark="partwright"
        standfirst="Personal projects that have gone their separate repos. Firmware, bots, printed things, and the machinery that still checks on all of them."
        colophon="Every project is self-contained and owes the same four files: a gate, a build, docs, and a note."
      />
      <CountBand start="{groups.length} sections" end="{works} works" />
      <Tabs label="Sections" tabs={groups} />
      {#each groups as group, i (group.id)}
        <div id={group.id} hidden={i !== 0}>
          <Labels>
            {#each group.items as item (item.name)}
              <LabelCard {...item} />
            {/each}
          </Labels>
        </div>
      {/each}
      <Plate start="Built in many repositories, deployed from one machine" />
    </Page>
    <Door overlay word="boo" label="nothing to escape from" />
  </section>

  <section>
    <h3>Page: a reading page</h3>
    <p>A Page that scrolls, with the held title opening and the plate's neighbours.</p>
    <Page>
      <Marks />
      <Masthead middle="Terminals">
        {#snippet start()}<a href="#index">partwright</a>{/snippet}
        {#snippet end()}<SchemeSwitch schemes={SCHEMES} />{/snippet}
      </Masthead>
      <Opening title held wordmark="Terminals" standfirst="Terminals and shells from the bytes up." />
      <CountBand start="{chapters.length} parts" place />
      <Tabs label="Chapters" tabs={chapters} />
      {#each chapters as chapter, i (chapter.id)}
        <div id={chapter.id} hidden={i !== 0}>
          <p>{chapter.label}: a section of the reading page, one on the sheet at a time.</p>
        </div>
      {/each}
      <Plate end="index" />
    </Page>
  </section>

  <section>
    <h3>Chrome: the site's frame</h3>
    <p>
      The template every page of the site but the index wears: facts as a Spec under the Opening,
      the count's right end naming the open tab of the strip in its bar, neighbours in the Plate.
    </p>
    <Chrome
      title="Phone stand"
      standfirst="A folding stand, printed in one piece."
      kind="made"
      site={{ href: '#index', label: 'partwright' }}
      schemes={SCHEMES}
      facts={[
        ['Printer', 'Bambu Lab A1'],
        ['Material', 'PETG, <em>translucent</em>'],
      ]}
      count={['3d printer', '']}
      place
      neighbours={{ prev: { href: '#prev', label: 'Tray' }, up: { href: '#index', label: 'all models' } }}
    >
      {#snippet bar()}<Tabs label="Parts" tabs={chrome} />{/snippet}
      {#each chrome as part, i (part.id)}
        <div id={part.id} hidden={i !== 0}>
          <p>{part.label}: one part of the page under the frame's strip.</p>
        </div>
      {/each}
    </Chrome>
  </section>

  <section>
    <h3>Door</h3>
    <p>A domain's public face: the wall without its sheet.</p>
    <Door word="cancelling..." label="nothing here yet" />
  </section>
</Group>
