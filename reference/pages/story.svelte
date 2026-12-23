<script>
  import {
    ComicRow,
    Cover,
    CoverCard,
    Gallery,
    Group,
    Lengths,
    Log,
    Media,
    Mood,
    Pair,
    Panels,
    PictureRow,
    SwatchStrip,
    Single,
    Split,
    StoryHead,
    Strip,
    TextPage,
    TreePage,
    LENGTHS,
  } from '../../src/components/index.js';
  import { place } from '../../src/story/layout.js';
  import { drawing, placeholder, shot } from '../placeholder.js';
  import plate from '../assets/plate.svg?raw';
  import { COPY } from '../fixtures/copy.js';

  // Every layout once, both sides of a split, and comic rows of one, two and three panels. The
  // components named here and not imported are drawn inside the layouts: StoryPage is the section
  // every layout is, Media and Drawing the pictures, Opener the picture that opens the viewer,
  // Inset the corner thumb, Spec the facts.
  // The numbered pages below; comic rows take no number.
  const COUNT = 10;
  let n = 0;
  const number = () => place(++n, COUNT);

  /**
   * @param {string} html
   * @param {string} [words] what it reads, when the markup differs
   */
  const box = (html, words = html) => ({ html, words });
  const long =
    'Two men in orange unbolt it before eight. They leave the four bolts standing in the pavement, <em>for later</em>, one of them says, and walk off with the seat between them.';
  const longWords = long.replace('<em>for later</em>', 'for later');
</script>

<Group id="story-openings" title="Head and cover" note="A story's title block and the pages that open it on a picture.">
  <section>
    <p>
      The layouts of a picture-led page. Narrow the window: a split stacks picture first, a strip
      folds to two across, and below 60rem of its own width a comic row goes one beat per line, a
      long box straddling the picture's edge and a short one staying inside its corner.
    </p>

    <StoryHead
      title="The week the benches left"
      date="2026-09-20"
      standfirst="Six signs, one street, and the morning the seats went with them."
      facts={[
        ['signs', '6'],
        ['reading', '4 minutes'],
      ]}
    />

    <Cover
      id="ref-cover"
      number={number()}
      heading="The week the benches left"
      media={{
        src: placeholder(16, 9, 'cover'),
        alt: 'A placeholder frame, sixteen by nine.',
        aspect: [16, 9],
        caption: 'The sign on the first bench, before the bench went.',
        eager: true,
        key: 'ref-cover-m1',
      }}
    />

    <Cover
      id="ref-cover-tall"
      number={number()}
      heading="A four by three lead, shown whole"
      media={{
        src: placeholder(4, 3, 'cover 4:3'),
        alt: 'A placeholder frame, four by three.',
        aspect: [4, 3],
        caption: 'Capped at 70vh by its own shape: the picture narrows rather than losing its edges.',
        key: 'ref-cover-tall-m1',
      }}
    />

    <p>The head in three lengths: a long title wraps on the wall's leading, the facts keep their column.</p>
    <Lengths stack>
      {#snippet specimen(l)}
        <StoryHead
          title={COPY.headline[l]}
          date="2026-09-20"
          standfirst={COPY.standfirst[l]}
          facts={[
            [COPY.row[l], COPY.reading[l]],
            ['reading', COPY.state[l]],
          ]}
        />
      {/snippet}
    </Lengths>
  </section>
</Group>

<Group id="story-text" title="Text beside pictures" note="A text page and the split, picture right and left; narrow the window and a split stacks picture first.">
  <section>
    <TextPage
      id="ref-text"
      number={number()}
      text='<p>On Monday the sign said <em>no sitting</em>, and there was still a bench under it to sit on. That is the version of the sign I think of as honest: a rule and the thing it applies to, side by side.</p><p>By Thursday the bench was gone and the sign was not. See <a href="#ref-pole">the pole</a> it hangs from.</p>'
    />

    <Split
      id="ref-pole"
      number={number()}
      side="right"
      heading="The pole, picture right"
      text='<p>A pole with one sign on it is a message. A pole with four is a committee. This one has grown a sign every year I have walked past it.</p><p>The newest is the smallest, and it is the only one anybody obeys.</p>'
      media={{
        src: placeholder(4, 3, 'split'),
        alt: 'A placeholder frame, four by three.',
        aspect: [4, 3],
        inset: { src: placeholder(1, 1, 'inset'), alt: 'The sign the drawing stands for.' },
        key: 'ref-pole-m1',
      }}
    />

    <Split
      id="ref-reply"
      number={number()}
      heading="The reply, picture left"
      text='<p>Somebody has answered the pole. A sheet of paper, taped under the lowest sign, lists the things that are still allowed.</p>'
      media={{ src: placeholder(1, 1, 'split'), alt: 'A placeholder frame, square.', aspect: [1, 1], key: 'ref-reply-m1' }}
    />
  </section>
</Group>

<Group id="story-strips" title="Strips and comics" note="A strip of four, and comic rows of one, two and three panels, their boxes straddling the picture edge.">
  <section>
    <Strip
      id="ref-strip"
      number={number()}
      heading="Four mornings"
      aspect={[1, 1]}
      text='<p>Same corner, four days. The order matters and the captions are the whole joke.</p>'
      media={['Mon.', 'Wed.', 'Fri.', 'Sun.'].map((day, i) => ({
        src: placeholder(1, 1, day),
        alt: `A placeholder panel, ${day}`,
        caption: day,
        key: `ref-strip-m${i + 1}`,
      }))}
    />

    <ComicRow
      id="ref-comic-1"
      heading="The bench, in three rows"
      aspect={[4, 3]}
      panels={[
        {
          src: placeholder(4, 1, 'span 3'),
          alt: 'A placeholder panel across the whole row.',
          span: 3,
          label: 'Monday',
          boxes: [
            box(
              'The bench is there. So is the sign, at the height of a seated head, which is where nobody sitting would ever read it.',
            ),
            box('I sat under it anyway.'),
          ],
          inset: { src: placeholder(1, 1, 'inset'), alt: 'The sign the drawing stands for.' },
          key: 'ref-comic-1-m1',
          gallery: 'ref-comic',
        },
      ]}
    />

    <ComicRow
      id="ref-comic-2"
      aspect={[4, 3]}
      panels={[
        {
          src: placeholder(8, 3, 'span 2'),
          alt: 'A placeholder panel two cells wide.',
          span: 2,
          label: 'Wednesday',
          boxes: [box(long, longWords), box('Later never says when.')],
          key: 'ref-comic-2-m1',
        },
        {
          src: placeholder(4, 3, 'span 1'),
          alt: 'A placeholder panel one cell wide.',
          label: 'Wednesday, noon',
          boxes: [box('A pigeon checks the bolts, then the sign, then leaves.')],
          key: 'ref-comic-2-m2',
        },
      ]}
    />

    <ComicRow
      id="ref-comic-3"
      aspect={[4, 3]}
      panels={[
        {
          src: placeholder(4, 3, 'long'),
          alt: 'A placeholder panel with a long box.',
          label: 'Friday',
          boxes: [
            box(
              'The sign is still up. It forbids sitting on a bench that is not there, which makes it the only rule on the street everyone keeps.',
            ),
            box('I stood under it, to be sure.'),
          ],
          key: 'ref-comic-3-m1',
        },
        {
          src: 'plate.svg',
          svg: plate,
          alt: 'A silent close-up: the bracket drawn in plan and front.',
          key: 'ref-comic-3-m2',
        },
        {
          src: placeholder(4, 3, 'short'),
          alt: 'A placeholder panel with one short box.',
          boxes: [box('By Sunday the bolts are gone too.')],
          key: 'ref-comic-3-m3',
        },
      ]}
    />
  </section>
</Group>

<Group id="story-columns" title="Pairs, trees and singles" note="Two columns told side by side, a folder tree, and one picture with its facts.">
  <section>
    <Pair
      id="ref-week"
      number={number()}
      heading="Monday and Thursday"
      columns={[
        '<p><strong>Monday.</strong> A rule and the thing it applies to, side by side. The sign binds because the check still finds a bench on the street.</p>',
        '<p><strong>Thursday.</strong> The same sign over an empty kerb. Nothing in the street matches it now, so what is still honest leaves it out, and says so at greater length than the left column does.</p>',
      ]}
      more={['<a href="#ref-pole">More on the pole</a>', '']}
    />

    <TreePage
      id="ref-walk"
      number={number()}
      heading="What the walk wrote"
      text='<p>One walk a day, one file per question. Select a file for what it is for and the first rows it holds.</p>'
      rows={[
        { name: 'walks/', depth: 0 },
        {
          name: 'signs.csv',
          depth: 1,
          kind: 'per sign',
          size: '6 rows',
          default: true,
          why: 'Every sign on the pole each morning, and whether its thing was still there.',
          sample: {
            table: {
              head: ['day', 'sign', 'thing'],
              rows: [
                ['mon', 'no sitting', 'bench'],
                ['thu', 'no sitting', '-'],
                ['thu', 'no cycling', 'kerb'],
                ['fri', 'no ball games', 'wall'],
              ],
            },
          },
        },
        { name: 'thu/', depth: 1 },
        {
          name: 'walk.json',
          depth: 2,
          kind: 'per walk',
          size: '1 walk',
          title: '<a href="#ref-walk">walk.json</a>',
          why: 'What the check kept, and what it dropped.',
          sample: { text: '{\n  "kept": ["no cycling"],\n  "dropped": ["no sitting"]\n}' },
        },
        { name: 'photos/', depth: 1, muted: true, why: 'The pictures the other pages hang. Nothing reads them back.' },
      ]}
    />

    <Single
      id="ref-single"
      number={number()}
      text='<p>The last one is not a prohibition sign at all. It is the bracket the sign used to hang from, and the four holes where the bolts were.</p>'
      facts={[
        ['taken', 'Saturday, early'],
        ['kept', 'yes'],
      ]}
      media={{
        src: placeholder(4, 3, 'single'),
        alt: 'A placeholder frame, four by three.',
        aspect: [4, 3],
        caption: 'The bracket, Saturday.',
        key: 'ref-single-m1',
      }}
    />

    <Single
      id="ref-bracket"
      number={number()}
      heading="The bracket, measured"
      text='<p>A drawing is inlined rather than linked, so its lines take the colours of the page.</p>'
      media={{
        src: 'plate.svg',
        svg: plate,
        alt: 'A plate with a hole through it, in plan and in front view, 60 wide.',
        aspect: [4, 3],
        key: 'ref-bracket-m1',
      }}
    />
  </section>
</Group>

<Group id="story-log" title="The build log" note="Versions in a rail, pictures at one height, and the three kinds a picture is.">
  <section>
    <p>
      A log entry holds its version in a rail while the entry scrolls; versions collapsed into one
      entry show the first small; the entry still to come is muted. Its pictures share one height
      and keep their shapes. Click a picture: the viewer steps through its group only, the arrow
      keys too, and captions it in the picture's style.
    </p>

    <Log
      id="ref-v1"
      version={{ from: null, to: 1 }}
      date="3 Nov"
      heading="Three plates"
      text="<p>Three concepts. The full-width plate won: it reads as part of the phone rather than a bandage over its eyes.</p>"
      media={[
        { src: placeholder(4, 3, 'photo'), alt: 'A placeholder photo, four by three.', aspect: [4, 3], kind: 'photo', gallery: 'build', caption: 'Three concepts side by side, shown only in the viewer', captionStyle: 'viewer', key: 'ref-v1-m1' },
        { src: drawing(16, 9), alt: 'A line drawing, sixteen by nine.', aspect: [16, 9], kind: 'drawing', gallery: 'build', caption: 'The plan, inverted in the dark', captionStyle: 'prose', key: 'ref-v1-m2' },
        { src: shot(1, 1), alt: 'A cleared screenshot, square.', aspect: [1, 1], kind: 'shot', gallery: 'build', caption: 'In Fusion', captionStyle: 'none', key: 'ref-v1-m3' },
      ]}
    />

    <Log
      id="ref-v2"
      version={{ from: 2, to: 5 }}
      date="4 Nov"
      heading="The first shape in Fusion"
      text="<p>Four versions in one entry: the rail shows the first small beside the last.</p>"
      media={[
        { src: placeholder(3, 4, 'open'), alt: 'A placeholder, three by four.', aspect: [3, 4], gallery: 'build', caption: 'Open', key: 'ref-v2-m1' },
        { src: placeholder(4, 3, 'standing'), alt: 'A placeholder, four by three.', aspect: [4, 3], gallery: 'build', caption: 'Standing', key: 'ref-v2-m2' },
      ]}
    />

    <Log id="ref-v6" version={{ from: null, to: 6 }} pending heading="A leg that folds flat" />

    <Strip
      id="ref-strip-height"
      number={number()}
      heading="One height, own shapes"
      fit="height"
      text="<p>A strip at <code>fit = &quot;height&quot;</code>: a wide picture takes more of the row. This group is its own: the viewer counts these three.</p>"
      media={[
        { src: placeholder(16, 9, 'wide'), alt: 'Wide.', aspect: [16, 9], gallery: 'strip', caption: 'Wide', key: 'ref-sh-m1' },
        { src: placeholder(3, 4, 'tall'), alt: 'Tall.', aspect: [3, 4], gallery: 'strip', caption: 'Tall', key: 'ref-sh-m2' },
        { src: placeholder(1, 1, 'square'), alt: 'Square.', aspect: [1, 1], gallery: 'strip', caption: 'Square', key: 'ref-sh-m3' },
      ]}
    />

    <p>A picture row on its own, at one height:</p>
    <PictureRow
      fit="height"
      media={[
        { src: placeholder(2, 1, 'a'), alt: 'A.', aspect: [2, 1], key: 'ref-row-m1' },
        { src: placeholder(1, 1, 'b'), alt: 'B.', aspect: [1, 1], key: 'ref-row-m2' },
      ]}
    />

    <p>Kinds: a photo as taken, a drawing turned negative in the dark, a screenshot on the mat.</p>
    <PictureRow
      media={[
        { src: placeholder(4, 3, 'photo'), alt: 'Photo.', aspect: [4, 3], kind: 'photo', caption: 'photo', key: 'ref-kind-m1' },
        { src: drawing(4, 3), alt: 'Drawing.', aspect: [4, 3], kind: 'drawing', caption: 'drawing', key: 'ref-kind-m2' },
        { src: shot(4, 3), alt: 'Shot.', aspect: [4, 3], kind: 'shot', caption: 'shot', key: 'ref-kind-m3' },
      ]}
    />
    <Media src={placeholder(4, 3, 'alone')} alt="A picture outside any gallery." aspect={[4, 3]} key="ref-alone" />
  </section>
</Group>

<Group id="story-viewer" title="The viewer" note="The picture viewer drawn in place: every caption style, a clamped caption and a short one.">
  <section>
    <p>The viewer drawn in place, once per caption style: label, prose, none.</p>
    <Gallery still={{ src: drawing(16, 9), alt: 'A drawing.', kind: 'drawing', caption: 'The plan, in plan', captionStyle: 'label', at: 2, count: 5 }} />
    <Gallery
      still={{ src: placeholder(4, 3, 'prose'), alt: 'A photo.', caption: 'A caption long enough to be a sentence: the leg stands the phone up for a video, and folds flat into the plate.', captionStyle: 'prose', at: 3, count: 5 }}
      parts={['counter', 'caption', 'prev', 'next', 'close']}
    />
    <Gallery still={{ src: shot(1, 1), alt: 'A shot.', kind: 'shot', captionStyle: 'none', at: 1, count: 1 }} parts={['counter', 'close']} />
    <p>A caption past three lines is clamped; the bar keeps the height of three either way.</p>
    <Gallery
      still={{ src: placeholder(4, 3, 'clamped'), alt: 'A photo.', caption: 'A caption that goes on: the plate under the phone, the leg that folds into it, the hinge printed in place, the screw that holds the camera bump clear of the table, and the felt pads that came last.', captionStyle: 'prose', at: 4, count: 5 }}
      parts={['counter', 'caption', 'prev', 'next', 'close']}
    />
    <Gallery
      still={{ src: placeholder(4, 3, 'short'), alt: 'A photo.', caption: 'Short.', captionStyle: 'prose', at: 5, count: 5 }}
      parts={['counter', 'caption', 'prev', 'next', 'close']}
    />

    <Gallery words={{ of: '{i} of {n}' }} />
  </section>
</Group>

<Group id="story-shelf" title="Moods and the shelf" note="A page told in two moods, a work's palette, and its covers on a shelf.">
  <section>
    <p>Two moods: the scheme in effect shows one.</p>
    <Mood scheme="light"><p>Told for a light page.</p></Mood>
    <Mood scheme="dark"><p>Told for a dark page.</p></Mood>

    <p>A shelf: a work's palette, then its covers.</p>
    <SwatchStrip colours={['#16181c', '#f2f0ec', '#c8312b', '#7a8794']} />
    <Panels>
      <CoverCard
        href="#ref-cover"
        title={{ light: 'The bench, by day', dark: 'The bench, by night' }}
        cover={{ light: placeholder(3, 2, 'light'), dark: placeholder(3, 2, 'dark') }}
        over="20 Sep 2026"
        under="light and dark"
      />
      <CoverCard href="#ref-pole" title="The pole" cover={placeholder(3, 2, 'cover')} over="21 Sep 2026" />
    </Panels>

    <p>A cover card per length: the title wraps under its cover, a long word breaks rather than spilling.</p>
    <Panels>
      {#each LENGTHS as l (l)}
        <CoverCard href="#story-shelf" title={COPY.headline[l]} cover={placeholder(3, 2, l)} over={COPY.state[l]} under={COPY.name[l]} />
      {/each}
    </Panels>
  </section>
</Group>
