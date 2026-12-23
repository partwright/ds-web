<script module>
  /** The closed set of tones a value or an action may take; a state and a tag take `Tag`'s. */
  export const TONES = Object.freeze(['ok', 'warn', 'danger']);
</script>

<script>
  import Input from '../../core/Input/Input.svelte';
  import Label from '../../core/Label/Label.svelte';
  import Select from '../../core/Select/Select.svelte';
  import Tag from '../../core/Tag/Tag.svelte';

  /** @typedef {import('../../../types.js').ConsoleReadout} Readout */
  /** @type {Readout} */
  let { title, href, state, rows = [], lists = [], prompt, tags = [], actions = [] } = $props();
  // Buttons need a form to post; a readout that only reports stays a plain run of tags.
  const acts = $derived(actions.length > 0 || tags.some((tag) => tag.action));
</script>

{#snippet controls()}
  {#if tags.length}
    <p class="ds-readout__tags">
      {#each tags as tag, i (i)}
        {#if tag.action}
          <Tag tone={tag.tone} submit formaction={tag.action} aria-pressed={tag.pressed}>{tag.text}</Tag>
        {:else}
          <Tag tone={tag.tone}>{tag.text}</Tag>
        {/if}
      {/each}
    </p>
  {/if}
  {#if actions.length}
    <p class="ds-readout__actions">
      {#each actions as act, i (i)}<Tag tone={act.tone} submit formaction={act.action}>{act.label}</Tag>{/each}
    </p>
  {/if}
{/snippet}

<section class="ds-readout">
  <header class="ds-readout__head">
    <Label as="h2">{#if href}<a {href}>{title}</a>{:else}{title}{/if}</Label>
    {#if state}<Tag tone={state.tone}>{state.text}</Tag>{/if}
  </header>
  {#if rows.length}
    <dl class="ds-readout__rows">
      {#each rows as [field, value, tone], i (i)}
        <dt>{field}</dt>
        <dd>{#if tone}<Tag {tone}>{value}</Tag>{:else}{value}{/if}</dd>
      {/each}
    </dl>
  {/if}
  {#each lists as list, l (l)}
    <div class="ds-readout__list">
      {#if list.title}<Label as="h3">{list.title}</Label>{/if}
      <ul>
        {#each list.items as item, i (i)}
          <li class="ds-readout__item">
            <span class="ds-readout__name">
              {#if item.href}<a href={item.href}>{item.text}</a>{:else}{item.text}{/if}
              {#if item.note}<span class="ds-readout__note">{item.note}</span>{/if}
            </span>
            {#if item.value}<span class="ds-readout__value">{#if item.tone}<Tag tone={item.tone}>{item.value}</Tag>{:else}{item.value}{/if}</span>{/if}
            {#if item.choice || item.toggle}
              <!-- A form per row: a select has no formaction, so the row's own form carries it. -->
              <form class="ds-readout__set" method="post" action={item.choice?.action ?? item.toggle?.action}>
                {#if item.choice}
                  <Select name={item.choice.name} aria-label={item.choice.label} data-ds-submit>
                    <option value="">{item.choice.label}</option>
                    {#each item.choice.options as [option, text] (option)}
                      <option value={option}>{text}</option>
                    {/each}
                  </Select>
                {/if}
                {#if item.toggle}
                  <Tag submit formaction={item.toggle.action} aria-pressed={item.toggle.pressed}>{item.toggle.label}</Tag>
                {/if}
              </form>
            {/if}
          </li>
        {/each}
      </ul>
      {#if list.pager}
        <nav class="ds-readout__pager" aria-label={list.pager.label}>
          {#each list.pager.links as link, i (i)}
            {#if link.href && !link.current}<a href={link.href}>{link.text}</a>{:else}<span aria-current={link.current ? 'page' : undefined}>{link.text}</span>{/if}
          {/each}
        </nav>
      {/if}
    </div>
  {/each}
  {#if prompt}
    <form class="ds-readout__prompt" method="post" action={prompt.action}>
      <Input type="text" name={prompt.name} placeholder={prompt.placeholder} aria-label={prompt.placeholder ?? prompt.submit} autocomplete="off" required />
      <Tag submit>{prompt.submit}</Tag>
    </form>
  {/if}
  {#if acts}
    <form class="ds-readout__form" method="post">{@render controls()}</form>
  {:else}
    {@render controls()}
  {/if}
</section>

<style>
  /* One subsystem's state: its name and verdict on a line, then what it measures. */
  .ds-readout {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: var(--ds-space-1);
    padding: var(--ds-space-2) var(--ds-space-3) var(--ds-space-3);
    /* Panel's seam: top and left on every cell, clipped by the board. */
    /* stylelint-disable-next-line property-disallowed-list -- CLAUDE.md: draw a seam on two sides and clip it, never border one side */
    box-shadow:
      calc(-1 * var(--ds-hairline)) 0 0 var(--ds-line),
      0 calc(-1 * var(--ds-hairline)) 0 var(--ds-line);
  }

  .ds-readout__head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--ds-space-2);
  }

  .ds-readout__head :global(h2) {
    color: var(--ds-text);
  }

  /* The field keeps to its word and the value takes the rest, wrapping anywhere: an address or
     a model id has no spaces to break at. */
  .ds-readout__rows {
    display: grid;
    /* The field wraps past half the row, so a long name leaves the value room to read. */
    grid-template-columns: fit-content(50%) minmax(0, 1fr);
    gap: 0 var(--ds-space-2);
    font-size: var(--ds-size-small);
    line-height: 1.35;
  }

  .ds-readout__rows > dt {
    color: var(--ds-muted);
    overflow-wrap: anywhere;
  }

  .ds-readout__rows > dd {
    overflow-wrap: anywhere;
    text-align: right;
  }

  /* A value with a tone is a Tag, so its square says it too, in the row's own type. No block:
     the readout's state is the loud one, and a block per row would be a texture. */
  .ds-readout__rows :global(.ds-tag),
  .ds-readout__value :global(.ds-tag) {
    margin-block: calc(-1 * var(--ds-hairline));
    padding-inline-end: 0;
    background: none;
    font-size: inherit;
    font-weight: inherit;
    overflow-wrap: anywhere;
    text-align: start;
  }

  .ds-readout__list {
    display: flex;
    flex-direction: column;
    font-size: var(--ds-size-small);
    line-height: 1.35;
  }

  .ds-readout__list :global(h3) {
    padding-top: var(--ds-space-1);
  }

  .ds-readout__list > ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* A name that links keeps its ink and is told apart by its underline, as the title is. */
  .ds-readout__name > a {
    color: inherit;
    text-decoration-thickness: var(--ds-hairline);
    text-underline-offset: 0.2em;
  }

  /* A thing per line: its name takes the room, what it reads and its controls keep to the end. */
  .ds-readout__item {
    display: flex;
    align-items: center;
    gap: var(--ds-space-2);
    padding-block: var(--ds-space-1);
    border-top: var(--ds-hairline) solid var(--ds-line-soft);
  }

  .ds-readout__name {
    min-width: 0;
    flex: 1;
    overflow-wrap: anywhere;
  }

  /* What a thing reads keeps to half the line, so its name is never squeezed out. */
  .ds-readout__value {
    max-width: 50%;
    overflow-wrap: anywhere;
    text-align: right;
  }

  .ds-readout__note {
    display: block;
    color: var(--ds-muted);
    font-size: var(--ds-size-micro);
  }

  /* A list's pages: links in the name's ink, the page shown in plain text, the rest muted. */
  .ds-readout__pager {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-1) var(--ds-space-2);
    padding-top: var(--ds-space-1);
    border-top: var(--ds-hairline) solid var(--ds-line-soft);
    color: var(--ds-muted);
  }

  .ds-readout__pager > a {
    color: var(--ds-text);
    text-decoration-thickness: var(--ds-hairline);
    text-underline-offset: 0.2em;
  }

  .ds-readout__pager > [aria-current] {
    color: var(--ds-text);
  }

  .ds-readout__set,
  .ds-readout__prompt {
    display: flex;
    align-items: center;
    gap: var(--ds-space-1);
  }

  /* The form only carries the post: its tags and actions stay rows of the readout's column. */
  .ds-readout__form {
    display: contents;
  }

  .ds-readout__tags,
  .ds-readout__actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-1);
  }

  /* Actions keep to the foot, so they line up across a row of readouts of unequal content. */
  .ds-readout__actions {
    margin-top: auto;
    padding-top: var(--ds-space-1);
  }
</style>
