<script>
  import {
    Band,
    Check,
    Group,
    Input,
    Lengths,
    Play,
    Progress,
    Textarea,
    Bleed,
    Card,
    Code,
    Field,
    Connector,
    Hint,
    Index,
    Label,
    Link,
    Panel,
    Panels,
    Prose,
    Provisional,
    Quantity,
    Rule,
    Select,
    Sheet,
    Spec,
    Specimen,
    Swatch,
    Swatches,
    Tag,
    Text,
    Title,
    Wall,
    LENGTHS,
  } from '../../src/components/index.js';
  import { PALETTE, SIZES } from '../../src/tokens/schema.js';
  import { COPY } from '../fixtures/copy.js';


  const SAMPLE = `def theme(path):  # one file, every value
    """Load a theme and fail on anything it invented."""
    data = tomllib.loads(path.read_text())
    return check(data, floors=[7.0, 5.5, 4.5])`;
  // What highlight.js and Prism emit, so both libraries' names are drawn mapped to the roles.
  const HLJS =
    '<span class="hljs-keyword">const</span> <span class="hljs-title">floor</span> ' +
    '<span class="hljs-operator">=</span> <span class="hljs-built_in">Math</span>' +
    '<span class="hljs-punctuation">.</span><span class="hljs-function">max</span>(' +
    '<span class="hljs-number">4.5</span>, <span class="hljs-symbol">ratio</span>); ' +
    '<span class="hljs-comment">// AA</span> <span class="hljs-string">"text"</span> ' +
    '<span class="hljs-regexp">/x/</span> <span class="hljs-literal">true</span> ' +
    '<span class="hljs-type">int</span> <span class="hljs-attr">attr</span> ' +
    '<span class="hljs-selector-tag">p</span> <span class="hljs-quote">quote</span>';
  const PRISM =
    '<span class="token keyword">let</span> <span class="token function">check</span>' +
    '<span class="token punctuation">(</span><span class="token number">7</span>' +
    '<span class="token operator">,</span> <span class="token boolean">false</span>' +
    '<span class="token punctuation">)</span> <span class="token comment">/* floor */</span> ' +
    '<span class="token string">"ok"</span> <span class="token regex">/y/</span> ' +
    '<span class="token char">\'c\'</span> <span class="token constant">PI</span> ' +
    '<span class="token symbol">:s</span> <span class="token important">!important</span> ' +
    '<span class="token atrule">@media</span> <span class="token class-name">Theme</span> ' +
    '<span class="token tag">p</span> <span class="token selector">.a</span> ' +
    '<span class="token attr-name">id</span>=<span class="token attr-value">"x"</span> ' +
    '<span class="token prolog">&lt;?xml?&gt;</span> <span class="token doctype">&lt;!doctype&gt;</span> ' +
    '<span class="token cdata">&lt;![CDATA[]]&gt;</span>';
</script>

<Group id="core-type" title="Palette and type" note="The roles, the scale and the three inks; what every other component is made of.">
  <section>
    <Label as="p">Palette</Label>
    <Swatches>
      {#each PALETTE as role (role)}
        <Swatch {role} />
      {/each}
    </Swatches>
  </section>

  <section>
    <Label as="p">Scale &middot; a Specimen per step; this page is one Specimens stack</Label>
    <div>
      {#each Object.keys(SIZES) as size (size)}
        <Specimen {size}>{size} &middot; Quenched, quoted, 0123</Specimen>
      {/each}
    </div>
  </section>

  <section>
    <Label as="p">Wall</Label>
    <Wall as="p">Quenched</Wall>
  </section>

  <section>
    <Label as="p">Title, Label and Text &middot; three lengths</Label>
    <Lengths>
      {#snippet specimen(l)}
        <Title as="p">{COPY.title[l]}</Title>
        <Label as="p">{COPY.label[l]}</Label>
        <Text as="p">{COPY.text[l]}</Text>
      {/snippet}
    </Lengths>
  </section>

  <section>
    <Label as="p">Prose</Label>
    <Rule />
    <Prose>
      <Title>A heading in the reading column</Title>
      <p>
        Body text runs to the measure and no further, because a line the width of a monitor is not a
        line anybody finishes. <strong>A strong run</strong> is a change of voice, not a heading, and an
        <Link href="#">anchor</Link> is underlined rather than coloured - in a monotone theme colour
        cannot be what marks a link. A <a href="#top">Markdown link</a> carries no class and reads the same.
        A link with a <Link href="https://en.wikipedia.org/wiki/Tooltip" note="What a tooltip is, and why one that hides the only label is a bad idea.">note</Link>
        shows it behind a mark, under the site's name; the link itself still follows.
      </p>
      <h3>A third-level heading</h3>
      <ul>
        <li>A list keeps its markers, inset a step.</li>
        <li>Items sit a small step apart.</li>
      </ul>
      <ol>
        <li>Numbered, the same.</li>
        <li>And a second.</li>
      </ol>
      <blockquote>A quotation is muted and ruled in the accent on its leading edge.</blockquote>
      <table>
        <thead>
          <tr><th>Pair</th><th>Floor</th><th>Why</th></tr>
        </thead>
        <tbody>
          <tr><td>text on bg</td><td>7.0</td><td>Where the reading happens; the one pair a theme can always afford.</td></tr>
          <tr><td>muted on bg</td><td>4.5</td><td>Labels and captions, still read.</td></tr>
        </tbody>
      </table>
      <p>Inline, <Code text="tokenNames()" language="javascript" /> highlights; a block scrolls inside its well:</p>
      <Code block language="python" text={SAMPLE} />
      <Code block tokens={HLJS} />
      <Code block tokens={PRISM} />
      <Code block text="plain text, escaped: <not a tag>" />
      <p>
        A measurement stands back a step: the plate is <Quantity>76 × 80 × 5.1 mm</Quantity> and the
        hinge clears by <Quantity>0.1 mm</Quantity>.
      </p>
      <p>A bare definition list, as a glossary writes one, is a spec sheet:</p>
      <dl>
        <dt>Hairline</dt>
        <dd>The one rule weight, dividing every row and every seam.</dd>
        <dt>Measure</dt>
        <dd>How wide a line of prose runs before it wraps; past it a reader loses the next line.</dd>
      </dl>
      <details>
        <summary>Why twenty-five versions</summary>
        <p>An aside folds under a quiet summary, there for the reader who asks.</p>
      </details>
    </Prose>
  </section>
</Group>

<Group id="core-controls" title="Inputs and controls" note="What a reader sets or presses, in its resting and disabled states.">
  <section>
    <Label as="p">Field and Select &middot; play steps through the options</Label>
    <Play play="select">
      <Lengths>
        {#snippet specimen(l)}
          <Field label={COPY.field[l]}>
            <Select name="sample-select-{l}">
              {#each LENGTHS as o (o)}
                <option selected={o === l}>{COPY.option[o]}</option>
              {/each}
            </Select>
          </Field>
        {/snippet}
      </Lengths>
    </Play>
  </section>

  <section>
    <Label as="p">Input &middot; a value, then empty on its placeholder, then disabled</Label>
    <Lengths>
      {#snippet specimen(l)}
        <Input name="sample-input-{l}" value={COPY.value[l]} aria-label={COPY.field[l]} />
        <Input name="sample-empty-{l}" placeholder={COPY.placeholder[l]} aria-label={COPY.field[l]} />
        <Input name="sample-off-{l}" value={COPY.value[l]} aria-label={COPY.field[l]} disabled />
      {/snippet}
    </Lengths>
  </section>

  <section>
    <Label as="p">Textarea &middot; a value, then empty on its placeholder</Label>
    <Lengths>
      {#snippet specimen(l)}
        <Textarea name="sample-area-{l}" value={COPY.area[l]} rows={3} aria-label={COPY.field[l]} />
        <Textarea name="sample-area-empty-{l}" placeholder={COPY.placeholder[l]} rows={2} aria-label={COPY.field[l]} />
      {/snippet}
    </Lengths>
  </section>

  <section>
    <Label as="p">Check &middot; in a Field; play toggles it</Label>
    <Play play="check">
      <Lengths>
        {#snippet specimen(l)}
          <Field label={COPY.check[l]}><Check name="sample-check-{l}" checked={l !== 'short'} /></Field>
        {/snippet}
      </Lengths>
    </Play>
  </section>

  <section>
    <Label as="p">Tag that acts &middot; a button and a link, hover me</Label>
    <Lengths>
      {#snippet specimen(l)}
        <p><Tag button>{COPY.button[l]}</Tag></p>
        <p><Tag href="#core-controls">{COPY.tag[l]}</Tag></p>
      {/snippet}
    </Lengths>
  </section>

  <section>
    <Label as="p">Tag by role &middot; the main action, any other, one that destroys</Label>
    <Lengths>
      {#snippet specimen(l)}
        <p>
          <Tag button tone="primary">{COPY.button[l]}</Tag>
          <Tag button>{COPY.button[l]}</Tag>
          <Tag button tone="danger">{COPY.button[l]}</Tag>
        </p>
      {/snippet}
    </Lengths>
  </section>

  <section>
    <Label as="p">Tag as a choice &middot; a toggle held down, then let go</Label>
    <Lengths>
      {#snippet specimen(l)}
        <p>
          <Tag button aria-pressed="true">{COPY.tag[l]}</Tag>
          <Tag button aria-pressed="false">{COPY.tag[l]}</Tag>
        </p>
      {/snippet}
    </Lengths>
  </section>

  <section>
    <Label as="p">Link &middot; in a line of text</Label>
    <Lengths>
      {#snippet specimen(l)}
        <Prose><p>See <Link href="#core-controls">{COPY.link[l]}</Link> before touching the valve.</p></Prose>
      {/snippet}
    </Lengths>
  </section>
</Group>

<Group id="core-containers" title="Containers and lines" note="What holds a block and what divides one block from the next.">
  <section>
    <Label as="p">Panels &middot; full bleed</Label>
    <Panels bleed>
      <Panel>
        <Label>Gate</Label>
        <Title as="span">check.sh</Title>
      </Panel>
      <Panel fill="accent">
        <Label loud>Exit</Label>
        <Title as="span">77 = skipped</Title>
      </Panel>
      <Panel fill="surface" href="#">
        <Label>Themes &middot; hover me</Label>
        <Title as="span">two</Title>
      </Panel>
      <Provisional>
        <Panel>
          <Label>Tokens &middot; provisional</Label>
          <Title as="span">16 colours</Title>
        </Panel>
      </Provisional>
    </Panels>
  </section>

  <section>
    <Label as="p">Panels &middot; in the sheet, accent acting</Label>
    <Panels>
      <Panel fill="accent" href="#">
        <Label loud>Accent &middot; hover me</Label>
        <Title as="span">inverts</Title>
      </Panel>
      <Panel href="#">
        <Label>Plain &middot; hover me</Label>
        <Title as="span">ground shift</Title>
      </Panel>
    </Panels>
  </section>

  <section>
    <Label as="p">Panels &middot; three lengths on one baseline</Label>
    <Panels>
      {#each LENGTHS as l (l)}
        <Panel>
          <Label>{COPY.label[l]}</Label>
          <Title as="span">{COPY.title[l]}</Title>
        </Panel>
      {/each}
    </Panels>
  </section>

  <section>
    <Label as="p">Band &middot; bled to both edges</Label>
    <Band bleed>
      <Label loud>Inverted in both schemes</Label>
      <Field label="field">
        <Select name="sample">
          <option>a select</option>
          <option>takes its ink</option>
        </Select>
      </Field>
    </Band>
    <Band>
      <Sheet>
        <Label loud>In the sheet, content on a Sheet of its own</Label>
      </Sheet>
    </Band>
  </section>

  <section>
    <Label as="p">Bleed &middot; past the sheet's width, kept off the edges by the gutter</Label>
    <Bleed>
      <Rule dotted />
    </Bleed>
  </section>

  <section>
    <Label as="p">Card &middot; the arrow over its text, the hand on its link</Label>
    <Lengths>
      {#snippet specimen(l)}
        <Card>
          <Title as="p"><Link href="#core-containers">{COPY.title[l]}</Link></Title>
          <Text as="p">{COPY.text[l]}</Text>
        </Card>
      {/snippet}
    </Lengths>
    <Card>
      <Title as="p"><Link href="#">design-system</Link></Title>
      <Text as="p">Any block a page lays out as one object, whatever it draws around itself.</Text>
    </Card>
  </section>

  <section>
    <Label as="p">Lines</Label>
    <div>
      <Rule />
      <Label as="p">Solid &middot; a division that exists</Label>
    </div>
    <div>
      <Rule dotted />
      <Label as="p">Dotted &middot; a relation, or something not settled</Label>
    </div>
    <Connector>
      {#snippet from()}build.js{/snippet}
      {#snippet to()}<Text>themes/*.toml</Text>{/snippet}
    </Connector>
  </section>

  <section>
    <Label as="p">Index</Label>
    <div>
      <Index label="September">
        <Prose>
          <p>
            <Link href="#">21, Monday</Link> &mdash; the label column is fixed, so every row in a long
            list agrees on where the content starts.
          </p>
        </Prose>
      </Index>
      {#each LENGTHS as l (l)}
        <Index label={COPY.label[l]}>
          <Prose><p>{COPY.text[l]}</p></Prose>
        </Index>
      {/each}
      <Index label="October">
        <Prose>
          <p>A second row, to show the hairline that divides them and the baseline both columns share.</p>
        </Prose>
      </Index>
    </div>
  </section>

  <section>
    <Label as="p">Spec</Label>
    <Spec rows={[['Contrast floor', '7:1 on the page, 5.5:1 on a panel'], ...LENGTHS.map((l) => /** @type {[string, string]} */ ([COPY.row[l], COPY.reading[l]]))]}>
      <dt>Source</dt>
      <dd>themes/<Code text="<name>.toml" /></dd>
      <dt>Converter</dt>
      <dd><Code text="build.js" /></dd>
      <dt>Status</dt>
      <dd>
        <Tag tone="ok">pass</Tag>
        <Tag tone="busy">running</Tag>
        <Tag tone="warn">pending</Tag>
        <Tag tone="danger">fail</Tag>
        <Tag>neutral</Tag>
        <Tag tone="ok" href="#">pass &middot; filter me</Tag>
        <Tag tone="warn" href="#">pending &middot; filter me</Tag>
        <Tag tone="danger" href="#">fail &middot; filter me</Tag>
        <Tag button>button &middot; hover me</Tag>
      </dd>
      <dt>Hint</dt>
      <dd>
        Two inks and their <Hint word="<em>contrast</em>" tail="," label="What contrast means"
          >How far apart two colours read, as a ratio.</Hint
        > the floor every pair clears.
      </dd>
    </Spec>
  </section>
</Group>

<Group id="core-status" title="Status and feedback" note="A verdict, a refusal, and work under way.">
  <section>
    <Label as="p">Tag &middot; a status in every tone, three lengths; the square's fill is the state</Label>
    <Lengths>
      {#snippet specimen(l)}
        <p>
          <Tag tone="ok">{COPY.tag[l]}</Tag>
          <Tag tone="busy">{COPY.tag[l]}</Tag>
          <Tag tone="warn">{COPY.tag[l]}</Tag>
          <Tag tone="danger">{COPY.tag[l]}</Tag>
          <Tag>{COPY.tag[l]}</Tag>
        </p>
      {/snippet}
    </Lengths>
  </section>

  <section>
    <Label as="p">Errors &middot; the control's border and a Field's message, in words</Label>
    <Lengths>
      {#snippet specimen(l)}
        <Field label={COPY.field[l]} error={COPY.error[l]}>
          <Input name="sample-bad-{l}" value={COPY.value[l]} aria-invalid="true" />
        </Field>
        <Field label={COPY.field[l]} error={COPY.error[l]}>
          <Select name="sample-bad-select-{l}" aria-invalid="true">
            <option>{COPY.option[l]}</option>
          </Select>
        </Field>
        <Field label={COPY.field[l]} error={COPY.error[l]}>
          <Textarea name="sample-bad-area-{l}" value={COPY.area[l]} rows={2} aria-invalid="true" />
        </Field>
      {/snippet}
    </Lengths>
  </section>

  <section>
    <Label as="p">Progress &middot; a share done, then indeterminate; play runs the share</Label>
    <Play play="progress">
      <Lengths>
        {#snippet specimen(l)}
          <Progress label={COPY.progress[l]} value={l === 'short' ? 0.1 : l === 'expected' ? 0.25 : 0.9} />
          <Progress label={COPY.progress[l]} />
        {/snippet}
      </Lengths>
    </Play>
  </section>

  <section>
    <Label as="p">Busy &middot; a button whose post is under way; play marks it for a moment</Label>
    <Play play="busy">
      <Lengths>
        {#snippet specimen(l)}
          <p><Tag submit aria-busy="true">{COPY.button[l]}</Tag></p>
          <p><Tag submit>{COPY.button[l]}</Tag></p>
        {/snippet}
      </Lengths>
    </Play>
  </section>
</Group>
