<script>
  import Label from '../../core/Label/Label.svelte';
  import Tag from '../../core/Tag/Tag.svelte';
  import Text from '../../core/Text/Text.svelte';
  import Knob from '../Knob/Knob.svelte';

  /**
   * `primary` is for the form the page is about: its button is the one ink fill.
   * @type {import('../../../types.js').ConsoleForm & { primary?: boolean }}
   */
  let { action, submit, primary = false, note = '', groups = [] } = $props();
</script>

<form class="ds-knobs" method="post" {action}>
  {#if groups.length}
    <div class="ds-knobs__groups">
      {#each groups as group, i (i)}
        <fieldset class={['ds-knobs__group', group.wide && 'ds-knobs__group--wide']}>
          {#if group.title}<legend class="ds-knobs__title"><Label>{group.title}</Label></legend>{/if}
          <div class="ds-knobs__fields">
            {#each group.knobs as knob (knob.name)}
              <Knob {...knob} />
            {/each}
          </div>
        </fieldset>
      {/each}
    </div>
  {/if}
  <p class="ds-knobs__bar">
    <Tag submit tone={primary ? 'primary' : undefined}>{submit}</Tag>
    {#if note}<Text>{note}</Text>{/if}
  </p>
</form>

<style>
  /* A plain POST: the server answers with the page again, so the form needs no script. */
  .ds-knobs {
    display: grid;
    gap: var(--ds-space-2);
  }

  /* Groups side by side while each keeps a readable row. An empty column stays empty: a lone group
     across the sheet would set each control a hand's width from its name. */
  .ds-knobs__groups {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
    align-items: start;
    gap: var(--ds-space-3) var(--ds-space-6);
  }

  .ds-knobs__group {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  .ds-knobs__title {
    padding: 0 0 var(--ds-space-1);
  }

  .ds-knobs__fields {
    display: grid;
  }

  /* A group of long texts takes the whole row and sets them beside each other. */
  .ds-knobs__group--wide {
    grid-column: 1 / -1;
  }

  .ds-knobs__group--wide .ds-knobs__fields {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
    column-gap: var(--ds-space-6);
  }

  .ds-knobs__bar {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--ds-space-2);
    font-size: var(--ds-size-small);
  }
</style>
