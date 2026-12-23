<script>
  import Core from './pages/core.svelte';
  import { Field, Masthead, Prose, Select, Sheet, Specimens, Tabs, Text, Viewport, Wall } from '../src/components/index.js';
  import Chrome from './pages/chrome.svelte';
  import Reading from './pages/reading.svelte';
  import Story from './pages/story.svelte';
  import Console from './pages/console.svelte';

  /** @type {{ themes: Array<{ name: string, label: string }>, schemes: string[] }} */
  let { themes, schemes } = $props();

  // One area of the system per tab: the whole page in one column ran to thirty screens.
  const areas = [
    { id: 'core', label: 'Core', page: Core },
    { id: 'chrome', label: 'Chrome', page: Chrome },
    { id: 'reading', label: 'Reading', page: Reading },
    { id: 'story', label: 'Story', page: Story },
    { id: 'console', label: 'Console', page: Console },
  ];
</script>

<!-- The head goes when the page is the one inside the width switch's frame: the outer page's
     controls drive it. -->
<div id="reference-head">
<Masthead start="Design system &middot; reference">
  {#snippet end()}
    <Field label="theme">
      <Select id="theme">
        {#each themes as theme (theme.name)}
          <option value={theme.name}>{theme.label}</option>
        {/each}
      </Select>
    </Field>
    <Field label="scheme">
      <Select id="scheme">
        <option value="">system</option>
        <option value="light">light</option>
        <option value="dark">dark</option>
        {#each schemes as scheme (scheme)}
          <option value={scheme}>{scheme}</option>
        {/each}
      </Select>
    </Field>
    <Field label="width">
      <Select id="width">
        <option value="">full</option>
        <option value="phone">phone 360</option>
        <option value="tablet">tablet 800</option>
      </Select>
    </Field>
  {/snippet}
</Masthead>

<Tabs label="Areas" tabs={areas} />
</div>

<Viewport title="The reference page at the chosen width" />

<div id="reference-sheet">
<Sheet as="main">
  {#each areas as area, i (area.id)}
    <div id={area.id} hidden={i !== 0}>
      <Specimens>
        {#if i === 0}
          <section>
            <Wall>Reference</Wall>
            <Prose>
              <Text as="p">
                Every component the system defines, in every variant it has, drawn by the same
                renderer a consuming project uses. Change a theme and this page changes with it; if
                something here looks wrong, the fix is a token, not a page.
              </Text>
            </Prose>
          </section>
        {/if}
        <area.page />
      </Specimens>
    </div>
  {/each}
</Sheet>
</div>
