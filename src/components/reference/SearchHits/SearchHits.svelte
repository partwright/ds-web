<script>
  /**
   * What src/client/search.js draws into the search dialog, drawn once so the reference wears
   * every part the script makes. A hit is the text around its match; `more` the hidden ones.
   * @type {{
   *   label: string,
   *   hits: Array<{ before: string, match: string, after: string }>,
   *   more: string,
   *   none: string,
   *   found: string,
   * }}
   */
  let { label, hits, more, none, found } = $props();
</script>

<div class="ds-search">
  <section class="ds-search__group">
    <h3 class="ds-search__head">{label}<span class="ds-search__count">{hits.length + 2}</span></h3>
    <ol class="ds-search__hits">
      {#each hits as hit, i (i)}
        <li class="ds-search__item">
          <button class="ds-search__hit" type="button"
            >{hit.before}<mark class="ds-search__mark">{hit.match}</mark>{hit.after}</button
          >
        </li>
      {/each}
    </ol>
    <button class="ds-tag ds-search__more" type="button">{more}</button>
  </section>
  <p class="ds-search__none">{none}</p>
  <p class="ds-search__found">{found}</p>
</div>
