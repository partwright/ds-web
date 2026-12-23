<script>
  import { Board, Deck, Fold, Group, Knob, Knobs, Label, LENGTHS, Lengths, Play, Readout, Refresh, Text } from '../../src/components/index.js';
  import doc from '../../examples/console/console.json';
  import { COPY } from '../fixtures/copy.js';

  const page = /** @type {import('../../src/types.js').ConsoleDocument} */ (/** @type {unknown} */ (doc));
  const form = /** @type {import('../../src/types.js').ConsoleForm} */ (page.knobs);
  const TONE = /** @type {const} */ ({ short: 'ok', expected: 'warn', long: 'danger' });

  /** @type {import('../../src/types.js').ConsoleReadout[]} */
  const readouts = LENGTHS.map((l) => ({
    title: COPY.title[l],
    state: { text: COPY.state[l], tone: TONE[l] },
    rows: [
      [COPY.row[l], COPY.reading[l]],
      ['firmware', l === 'long' ? COPY.reading.long : '2.8.1', TONE[l]],
    ],
    lists: [
      {
        items: [{ text: COPY.label[l], note: COPY.hint[l], value: COPY.tag[l], tone: TONE[l] }],
        pager: {
          label: 'Pages',
          links: [{ text: 'newer' }, { text: '1', current: true }, { text: '2', href: '#console-readouts' }, { text: 'older', href: '#console-readouts' }],
        },
      },
    ],
    tags: [{ text: COPY.tag[l] }, { text: COPY.state[l], tone: TONE[l] }],
    actions: [{ action: '#console-readouts', label: COPY.button[l] }],
  }));

  /** @type {import('../../src/types.js').ConsoleForm} */
  const lengths = {
    action: '#console-knobs',
    submit: COPY.button.expected,
    note: COPY.hint.expected,
    groups: LENGTHS.map((l) => ({
      title: COPY.title[l],
      knobs: [
        { name: `text-${l}`, label: COPY.label[l], kind: 'text', value: COPY.value[l], hint: COPY.hint[l] },
        { name: `empty-${l}`, label: COPY.field[l], kind: 'text', value: '', placeholder: COPY.placeholder[l] },
        { name: `number-${l}`, label: COPY.field[l], kind: 'number', value: 14, min: 1, max: 40 },
        { name: `switch-${l}`, label: COPY.check[l], kind: 'switch', value: true },
        { name: `choice-${l}`, label: COPY.field[l], kind: 'choice', value: l, options: LENGTHS.map((o) => [o, COPY.option[o]]) },
        { name: `area-${l}`, label: COPY.label[l], kind: 'area', value: COPY.area[l], rows: 2 },
      ],
    })),
  };

  /** @type {import('../../src/types.js').ConsoleForm} */
  const refused = {
    action: '#console-knobs',
    submit: COPY.button.expected,
    note: 'Nothing is saved until every row is right.',
    groups: LENGTHS.map((l) => ({
      title: COPY.title[l],
      knobs: [
        { name: `bad-text-${l}`, label: COPY.label[l], kind: 'text', value: COPY.value[l], error: COPY.error[l] },
        { name: `bad-number-${l}`, label: COPY.field[l], kind: 'number', value: 400, min: 1, max: 40, hint: COPY.hint[l], error: COPY.error[l] },
        { name: `bad-choice-${l}`, label: COPY.field[l], kind: 'choice', value: l, options: LENGTHS.map((o) => [o, COPY.option[o]]), error: COPY.error[l] },
        { name: `bad-area-${l}`, label: COPY.label[l], kind: 'area', value: COPY.area[l], rows: 2, error: COPY.error[l] },
      ],
    })),
  };
</script>

<Group id="console-deck" title="The deck" note="The whole console as the example document renders it: readouts, the settings form and folds.">
  <section>
    <Label as="p">Console &middot; Deck of a Board of Readouts, Knobs and Folds</Label>
    <Deck>
      <Refresh id="reference-board" every={0}>
        <Board>
          {#each page.readouts as readout, i (i)}
            <Readout {...readout} />
          {/each}
        </Board>
      </Refresh>
      <Knobs {...form} primary />
      <Fold title="A fold, open" open>
        <Knob name="sample-knob" label="A Knob by itself" kind="number" value={3} hint="Its hint." />
      </Fold>
      <Fold id="reference-fold" title="A fold, shut"><p>Held until asked for.</p></Fold>
    </Deck>
  </section>
</Group>

<Group id="console-readouts" title="Readouts and refresh" note="One subsystem each; a region the server rereads, busy while it does and dimmed when it could not.">
  <section>
    <Label as="p">Readout &middot; three lengths on one Board, actions on one foot line</Label>
    <Board>
      {#each readouts as readout, i (i)}
        <Readout {...readout} />
      {/each}
    </Board>
  </section>

  <section>
    <Label as="p">Refresh &middot; play rereads it: busy, then done</Label>
    <Play play="busy" label="play busy">
      <Refresh id="reference-busy">
        <Board>
          <Readout {...readouts[1]} />
        </Board>
      </Refresh>
    </Play>
  </section>

  <section>
    <Label as="p">Refresh &middot; play loses the server: the region dims, then recovers</Label>
    <Play play="stale" label="play stale">
      <Refresh id="reference-stale">
        <Board>
          <Readout {...readouts[0]} />
        </Board>
      </Refresh>
    </Play>
  </section>
</Group>

<Group id="console-knobs" title="Knobs" note="The settings form: every kind of knob, three lengths, refused values, and a post under way.">
  <section>
    <Label as="p">Knobs &middot; a group per length</Label>
    <Knobs {...lengths} />
  </section>

  <section>
    <Label as="p">Knob errors &middot; the name and the message in the danger ink</Label>
    <Knobs {...refused} />
  </section>

  <section>
    <Label as="p">Submitting &middot; play marks the form and its button busy</Label>
    <Play play="busy" label="play submit">
      <Knobs action="#console-knobs" submit={COPY.button.long} note={COPY.hint.short} groups={[{ knobs: [{ name: 'busy-limit', label: COPY.field.expected, kind: 'number', value: 14 }] }]} />
    </Play>
  </section>
</Group>

<Group id="console-folds" title="Folds" note="What a console holds but a glance does not need.">
  <section>
    <Label as="p">Fold &middot; three lengths of title; play opens and shuts them</Label>
    <Play play="fold">
      <Lengths>
        {#snippet specimen(l)}
          <Fold title={COPY.title[l]} open={l === 'expected'}><Text as="p">{COPY.text[l]}</Text></Fold>
        {/snippet}
      </Lengths>
    </Play>
  </section>
</Group>

<Group id="console-records" title="Records" note="A record in parts: a dialog's or a fold's folds, a small row each, its raw record a press away.">
  <section>
    <Label as="p">Fold &middot; nested, with a note and its raw record; three lengths of title</Label>
    <Lengths>
      {#snippet specimen(l)}
        <Fold title={COPY.title[l]} note={COPY.hint[l]} raw={'{"turn": 1, "heard": "lights off"}'} open={l === 'expected'}>
          <Fold nested title={COPY.label[l]} note={COPY.tag[l]} raw={'{"role": "user"}'} open><Text as="p">{COPY.text[l]}</Text></Fold>
          <Fold nested title={COPY.field[l]} note={COPY.state[l]}><Text as="p">{COPY.text[l]}</Text></Fold>
        </Fold>
      {/snippet}
    </Lengths>
  </section>
</Group>
