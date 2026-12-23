<script>
  import Link from '../../core/Link/Link.svelte';

  /** @type {{ links: Array<{ href: string, label: string }> }} */
  let { links } = $props();
</script>

<p class="ds-more-links">
  {#each links as link (link.href)}
    <Link href={link.href}>{link.label}</Link>
  {/each}
</p>

<style>
  /* Adjacent more-links share a row. */
  .ds-more-links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-1) var(--ds-space-4);
    font-size: var(--ds-size-small);
  }
</style>
