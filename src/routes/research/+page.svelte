<script lang="ts">
  import { SOCIAL_IMAGE } from "$lib/social";
  import ArticleCard from "$lib/components/ArticleCard.svelte";
  import { articlesIn } from "$lib/data/articles";

  const items = articlesIn("research");
  const compareCount = articlesIn("compare").length;

  const url = "https://predictiontools.directory/research";
  const title = "Research: how prediction markets work | predictiontools.directory";
  const description =
    "Explainers on how prediction markets work, how event contracts are priced and settled, and how they are regulated, with every claim sourced and dated.";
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
    name: "Research",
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
    <span class="text-fg">Research</span>
  </nav>

  <header class="mt-8 grid gap-6 border-b border-line pb-10 lg:grid-cols-12 lg:items-end">
    <div class="lg:col-span-8">
      <span class="eyebrow">Research · {items.length} {items.length === 1 ? "article" : "articles"}</span>
      <h1 class="h-display mt-4 text-fg">How it works, <em>with sources.</em></h1>
    </div>
    <p class="lg:col-span-4 text-[16px] leading-relaxed text-fg-2">
      Plain explainers on prediction markets: how prices read as probabilities, how markets settle,
      and where the rules stand. Written like a data desk — specific, dated, and linked to the
      source behind each claim.
    </p>
  </header>

  <section class="mt-10" aria-label="Research articles">
    <div class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {#each items as article (article.href)}
        <ArticleCard {article} featured />
      {/each}
    </div>
  </section>

  <section class="mt-16 rounded-2xl border border-line bg-bg-sunken p-6 sm:p-8">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <span class="eyebrow">Compare</span>
        <p class="mt-2 text-[16px] text-fg">
          Ready to weigh venues and tools against each other?
        </p>
      </div>
      <a href="/compare" class="ng-btn">Browse Compare ({compareCount}) →</a>
    </div>
  </section>
</div>
