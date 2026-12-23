<script>
  import Label from '../../core/Label/Label.svelte';
  import Panel from '../../core/Panel/Panel.svelte';
  import Title from '../../core/Title/Title.svelte';
  import Mood from '../Mood/Mood.svelte';

  /**
   * One work on a shelf: its cover in a heavy ink frame, a line over the title and one under,
   * all linking the work. A work told in two moods carries a cover and a title for each, and the
   * scheme in effect shows one, as the work's page does.
   * @type {{
   *   href: string,
   *   title: string | { light: string, dark: string },
   *   cover: string | { light: string, dark?: string },
   *   over?: string,
   *   under?: string,
   * }}
   */
  let { href, title, cover, over = '', under = '' } = $props();
  const covers = $derived(typeof cover === 'string' ? { light: cover } : cover);
  const paired = $derived(Boolean(covers.dark));
</script>

<Panel>
  <div class="ds-cover-card">
    <!-- The title is the link a reader tabs to; the cover is the same link for the pointer. -->
    <a class="ds-cover-card__cover" {href} tabindex="-1" aria-hidden="true">
      {#if paired}
        <Mood as="span" scheme="light"><img src={covers.light} alt="" loading="lazy" /></Mood>
        <Mood as="span" scheme="dark"><img src={covers.dark} alt="" loading="lazy" /></Mood>
      {:else}
        <img src={covers.light} alt="" loading="lazy" />
      {/if}
    </a>
    <div class="ds-cover-card__text">
      {#if over}<Label as="p">{over}</Label>{/if}
      <Title as="h2">
        <a class="ds-cover-card__link" {href}>
          {#if typeof title === 'string'}{title}{:else}<Mood as="span" scheme="light">{title.light}</Mood><Mood as="span" scheme="dark"
              >{title.dark}</Mood
            >{/if}
        </a>
      </Title>
      {#if under}<Label as="p">{under}</Label>{/if}
    </div>
  </div>
</Panel>

<style>
  /* The card fills its panel from the top, so covers in a row line up whatever the words under
     them run to; a panel pins its last child to the bottom otherwise. */
  .ds-cover-card {
    display: grid;
    flex: 1 0 auto;
    align-content: start;
    gap: var(--ds-space-3);
  }

  /* A comic's cover in the comic's own ink frame: three hairlines of text colour. */
  .ds-cover-card__cover {
    display: block;
    aspect-ratio: 3 / 2;
    overflow: hidden;
    border: calc(3 * var(--ds-hairline)) solid var(--ds-text);
    background: var(--ds-text);
  }

  .ds-cover-card__cover img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .ds-cover-card__text {
    display: grid;
    gap: var(--ds-space-1);
  }

  .ds-cover-card__link {
    color: inherit;
    text-decoration-thickness: var(--ds-hairline);
    text-underline-offset: 0.2em;
  }
</style>
