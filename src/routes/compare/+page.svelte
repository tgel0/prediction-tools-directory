<script lang="ts">
  import { SOCIAL_IMAGE } from "$lib/social";
  import ArticleCard from "$lib/components/ArticleCard.svelte";
  import { articlesIn } from "$lib/data/articles";

  const items = articlesIn("compare");
  const researchCount = articlesIn("research").length;
  const AGGREGATORS = "/compare/prediction-market-aggregators";
  const aggregators = items.find((a) => a.href === AGGREGATORS);
  const rest = items.filter((a) => a.href !== AGGREGATORS);

  const url = "https://predictiontools.directory/compare";
  const title = "Compare prediction markets and tools | predictiontools.directory";
  const description =
    "Side-by-side comparisons, alternatives and best-of roundups for prediction markets and the tools around them, built from the open predictiontools.directory dataset.";
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:type" content="website" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={url} />
  <meta property="og:image" content={SOCIAL_IMAGE} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:image" content={SOCIAL_IMAGE} />
  <meta property="og:site_name" content="predictiontools.directory" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@predictiontools" />
  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Compare",
    url,
    description,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((a, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: a.title,
        url: "https://predictiontools.directory" + a.href
      }))
    }
  })}</script>`}
</svelte:head>

<div class="ng-wrap py-8 sm:py-12">
  <nav aria-label="Breadcrumb" class="flex items-center gap-2 font-mono text-[12px] text-muted">
    <a href="/" class="hover:text-fg transition-colors">Directory</a>
    <span>/</span>
    <span class="text-fg">Compare</span>
  </nav>

  <header class="mt-8 grid gap-6 border-b border-line pb-10 lg:grid-cols-12 lg:items-end">
    <div class="lg:col-span-8">
      <span class="eyebrow">Compare · {items.length} articles</span>
      <h1 class="h-display mt-4 text-fg">Side by side, <em>same yardstick.</em></h1>
    </div>
    <p class="lede lg:col-span-4 text-[16px] leading-relaxed text-fg-2">
      Venues, tools and collections compared on the same fields: fees, access, markets and the
      tooling around them. Every figure links to its source and carries the date it was checked.
      We describe the differences; we don't pick sides.
    </p>
  </header>

  <!-- The prediction market aggregators roundup, folded in from the old Aggregators nav item, leads the page. -->
  {#if aggregators}
    <section class="mt-10" aria-label="Featured: prediction market aggregators">
      <ArticleCard article={aggregators} featured horizontal />
    </section>
  {/if}

  <section class="mt-5" aria-label="Comparison articles">
    <div class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {#each rest as article (article.href)}
        <ArticleCard {article} />
      {/each}
    </div>
  </section>

  <section class="mt-16 rounded-2xl border border-line bg-bg-sunken p-6 sm:p-8">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <span class="eyebrow">Research</span>
        <p class="mt-2 text-[16px] text-fg">
          New to prediction markets? Start with the explainers.
        </p>
      </div>
      <a href="/research" class="ng-btn">Browse Research ({researchCount}) →</a>
    </div>
  </section>
</div>
