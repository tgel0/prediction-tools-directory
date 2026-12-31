<script lang="ts">
  import { SOCIAL_IMAGE } from "$lib/social";
  import type { PageData } from "./$types";
  import ToolCard from "$lib/components/ToolCard.svelte";
  import { CATEGORIES, categoryToSlug, isToolActive, type Tool } from "$lib/data/schema";

  export let data: PageData;

  $: tools = data.filteredTools as unknown as Tool[];
  $: activeCount = tools.filter(isToolActive).length;
  $: canonicalUrl = `https://predictiontools.directory/category/${data.categorySlug}`;
  $: pageTitle = `${data.categoryName} — Prediction Market Tools | predictiontools.directory`;

  let selectedVenue = "All";

  $: venueCounts = (() => {
    const map = new Map<string, number>();
    for (const t of tools) {
      for (const m of t.supportedMarkets ?? []) {
        map.set(m, (map.get(m) ?? 0) + 1);
      }
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  })();

  $: visibleTools =
    selectedVenue === "All"
      ? tools
      : tools.filter((t) => (t.supportedMarkets ?? []).includes(selectedVenue));

  $: freeCount = tools.filter((t) => t.pricing === "Free" || t.pricing === "Freemium").length;
</script>

<svelte:head>
  <title>{pageTitle}</title>
  <meta name="description" content={data.description} />
  <link rel="canonical" href={canonicalUrl} />

  <meta property="og:type" content="website" />
  <meta property="og:title" content={pageTitle} />
  <meta property="og:description" content={data.description} />
  <meta property="og:url" content={canonicalUrl} />
  <meta property="og:image" content={SOCIAL_IMAGE} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:site_name" content="predictiontools.directory" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@predictiontools" />
  <meta name="twitter:title" content={pageTitle} />
  <meta name="twitter:description" content={data.description} />
  <meta name="twitter:image" content={SOCIAL_IMAGE} />

  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": data.categoryName,
    "description": data.description,
    "url": canonicalUrl
  })}</script>`}
</svelte:head>

<div class="ng-wrap py-8 sm:py-12">
  <nav aria-label="Breadcrumb" class="flex items-center gap-2 font-mono text-[12px] text-muted">
    <a href="/" class="hover:text-fg transition-colors">Directory</a>
    <span>/</span>
    <span class="text-fg">{data.categoryName}</span>
  </nav>

  <header class="mt-6 border-b border-line pb-8">
    <div class="flex flex-wrap items-center gap-3">
      <span class="eyebrow">Category</span>
      <span class="font-mono text-[12px] text-muted tnum">
        {tools.length} tools ({activeCount} active)
      </span>
    </div>
    <h1 class="mt-3 font-sans text-[34px] sm:text-[48px] font-semibold leading-[1.02] tracking-[-0.04em] text-fg">
      {data.categoryName}
    </h1>
    <p class="mt-3 max-w-3xl text-[16px] leading-relaxed text-fg-2">
      {data.description}
    </p>

    {#if venueCounts.length > 0}
      <div class="mt-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={selectedVenue === "All"}
          on:click={() => (selectedVenue = "All")}
          class="ng-pill tnum"
        >
          All venues <span class="font-mono text-[11px] opacity-70">{tools.length}</span>
        </button>
        {#each venueCounts as [venue, count]}
          <button
            type="button"
            aria-pressed={selectedVenue === venue}
            on:click={() => (selectedVenue = venue)}
            class="ng-pill tnum"
          >
            {venue} <span class="font-mono text-[11px] opacity-70">{count}</span>
          </button>
        {/each}
      </div>
    {/if}
  </header>

  <div class="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
    {#each visibleTools as tool (tool.slug)}
      <ToolCard {tool} />
    {/each}
  </div>

  <!-- Other categories -->
  <section class="mt-14 border-t border-line pt-10">
    <span class="eyebrow">Other Categories</span>
    <div class="mt-4 flex flex-wrap gap-2">
      {#each CATEGORIES.filter((c) => c !== data.categoryName) as cat}
        <a href="/category/{categoryToSlug(cat)}" class="ng-pill">
          {cat} →
        </a>
      {/each}
    </div>
  </section>

  <!-- Compact below-the-fold FAQ -->
  <section class="mt-12 border-t border-line pt-10">
    <span class="eyebrow">FAQ</span>
    <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
      <div class="ng-card p-5">
        <h2 class="font-sans text-[15px] font-semibold text-fg">
          How many {data.categoryName.toLowerCase()} are listed here?
        </h2>
        <p class="mt-2 text-[14px] leading-relaxed text-fg-2">
          The directory tracks {tools.length} {data.categoryName.toLowerCase()} ({activeCount} marked active). {freeCount} of them offer a free or freemium tier.
        </p>
      </div>
      <div class="ng-card p-5">
        <h2 class="font-sans text-[15px] font-semibold text-fg">
          How do I add a missing tool to {data.categoryName}?
        </h2>
        <p class="mt-2 text-[14px] leading-relaxed text-fg-2">
          Anyone can <a href="/submit" class="text-signal-deep hover:underline">submit a tool</a> via GitHub PR or issue. Every listing is checked by hand before publishing.
        </p>
      </div>
    </div>
  </section>
</div>
