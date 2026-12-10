<script lang="ts">
  import { page } from "$app/state";
  import { BEACON_PAGES, beaconPage } from "#lib/beacondocs.ts";
  import { beaconFiles } from "#lib/beaconfiles.ts";
  import BeaconDownloads from "#lib/BeaconDownloads.svelte";
  const doc = $derived(beaconPage(page.params.slug ?? "", beaconFiles));
  const i = $derived(doc ? BEACON_PAGES.findIndex((p) => p.slug === doc.slug) : -1);
  const withDownloads = $derived(doc?.slug === "" || doc?.slug === "install");
  const cut = $derived(doc ? doc.html.indexOf("</h1>") + 5 : 0);
  const title = $derived(doc && cut > 4 ? doc.html.slice(0, cut) : "");
  const body = $derived(doc ? doc.html.slice(title.length) : "");
  const href = (slug: string) => (slug ? `/beacon/${slug}` : "/beacon");
</script>

<svelte:head><title>{doc ? `${doc.title} · openRMS Beacon (preview)` : "Not found"} · openRMS Atlas</title></svelte:head>

{#if doc}
  <!-- Our own docs, rendered with raw HTML turned off (lib/beacondocs.ts). -->
  <article
    class="max-w-[820px] [&_h1]:mt-0 [&_h2]:mt-7 [&_h3]:mt-5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:my-1
      [&_table]:my-3 [&_table]:block [&_table]:overflow-x-auto [&_table]:text-sm [&_th]:border-b [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_td]:border-b [&_td]:px-2 [&_td]:py-1 [&_td]:align-top"
  >
    <!-- Downloads go right under the page title on the overview and install pages. -->
    {#if withDownloads}{@html title}<BeaconDownloads />{@html body}{:else}{@html doc.html}{/if}
  </article>
  <nav aria-label="Previous and next page" class="mt-8 flex justify-between gap-4 border-t pt-3 text-sm">
    {#if i > 0}<a href={href(BEACON_PAGES[i - 1].slug)}>← {BEACON_PAGES[i - 1].title}</a>{:else}<span></span>{/if}
    {#if i < BEACON_PAGES.length - 1}<a href={href(BEACON_PAGES[i + 1].slug)}>{BEACON_PAGES[i + 1].title} →</a>{/if}
  </nav>
{:else}
  <p>No such page in the Beacon guide. <a href="/beacon">Back to the overview</a>.</p>
{/if}
