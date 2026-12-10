<script lang="ts">
  import { page } from "$app/state";
  import { BEACON_PAGES, BEACON_RELEASE } from "#lib/beacondocs.ts";
  import { Badge } from "#lib/components/ui/badge/index.ts";
  let { children } = $props();
  const current = $derived(page.params.slug ?? "");
</script>

<div class="mb-3 flex flex-wrap items-center gap-2">
  <a href="/beacon" class="text-muted-foreground font-semibold no-underline">openRMS Beacon user guide</a>
  <Badge variant="outline">Preview</Badge>
</div>
<div class="bg-primary-soft mb-4 rounded-lg p-3 text-sm" role="note">
  openRMS Beacon v{BEACON_RELEASE.version} is a pre-release: expect changes. <a href={BEACON_RELEASE.url}>Release notes and downloads</a>
  · <a href="https://github.com/open-rms/openRMS-Beacon">source</a>.
</div>

<div class="flex flex-col gap-6 md:flex-row">
  <nav aria-label="Beacon guide" class="md:w-56 md:shrink-0">
    <ul class="m-0 list-none p-0 text-sm">
      {#each BEACON_PAGES as p}
        <li>
          <a
            href={p.slug ? `/beacon/${p.slug}` : "/beacon"}
            aria-current={current === p.slug ? "page" : undefined}
            class="text-muted-foreground aria-[current=page]:text-foreground aria-[current=page]:border-primary block border-l-2 border-transparent py-1 pl-3 no-underline"
          >{p.title}</a>
        </li>
      {/each}
    </ul>
  </nav>
  <div class="min-w-0 flex-1">{@render children()}</div>
</div>
