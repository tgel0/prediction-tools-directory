<script lang="ts">
  import { SOCIAL_IMAGE } from '$lib/social';
  import type { LandingPage } from '$lib/data/landing-pages';
  import ToolCard from "$lib/components/ToolCard.svelte";
  import { categoryToSlug } from "$lib/data/schema";
  import ArticleHero from "$lib/components/ArticleHero.svelte";

  export let landing: LandingPage;

  $: socialImage = landing.socialImage ?? { url: SOCIAL_IMAGE, width: 1200, height: 630 };
</script>

<svelte:head>
  <title>{landing.metaTitle} | predictiontools.directory</title>
  <meta name="description" content={landing.metaDescription} />
  <link rel="canonical" href={landing.url} />

  <meta property="og:type" content="website" />
  <meta property="og:title" content={landing.metaTitle} />
  <meta property="og:description" content={landing.metaDescription} />
  <meta property="og:url" content={landing.url} />
  <meta property="og:image" content={socialImage.url} />
  <meta property="og:image:width" content={String(socialImage.width)} />
  <meta property="og:image:height" content={String(socialImage.height)} />
  <meta property="og:site_name" content="predictiontools.directory" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@predictiontools" />
  <meta name="twitter:title" content={landing.metaTitle} />
  <meta name="twitter:description" content={landing.metaDescription} />
  <meta name="twitter:image" content={socialImage.url} />

  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": landing.faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.q,
      "acceptedAnswer": { "@type": "Answer", "text": faq.a }
    }))
  })}</script>`}
</svelte:head>

<div class="ng-wrap py-8 sm:py-12">
  <nav aria-label="Breadcrumb" class="flex items-center gap-2 font-mono text-[12px] text-muted">
    <a href="/" class="hover:text-fg transition-colors">Directory</a>
    <span>/</span>
    <a href="/compare" class="hover:text-fg transition-colors">Compare</a>
    <span>/</span>
    <span class="text-fg">{landing.title}</span>
  </nav>

  <div class="mt-6">
    <ArticleHero href="/compare/{landing.slug}" />
  </div>

  <header class="border-b border-line pb-8">
    <div class="flex flex-wrap items-center gap-3">
      <span class="eyebrow">
        {landing.config.kind === "market" ? "Tools by Venue" : "Curated Collection"}
      </span>
      <span class="font-mono text-[12px] text-muted tnum">
        {landing.tools.length} active tools
      </span>
    </div>

    <h1 class="mt-3 font-sans text-[34px] sm:text-[48px] font-semibold leading-[1.02] tracking-[-0.04em] text-fg">
      {landing.metaTitle}
    </h1>

    <div class="mt-4 max-w-3xl space-y-2.5 text-[16px] leading-relaxed text-fg-2">
      {#each landing.intro as paragraph}
        <p>{paragraph}</p>
      {/each}
    </div>

    <!-- Category jump pills -->
    {#if landing.groups.length > 1}
      <div class="mt-6 flex flex-wrap gap-2">
        {#each landing.groups as group}
          <a href="#group-{categoryToSlug(group.category)}" class="ng-pill tnum">
            {group.category} <span class="font-mono text-[11px] opacity-70">{group.tools.length}</span>
          </a>
        {/each}
      </div>
    {/if}
  </header>

  <!-- Grouped Tool Cards -->
  <div class="mt-10 space-y-12">
    {#each landing.groups as group}
      <section id="group-{categoryToSlug(group.category)}">
        <div class="flex items-baseline justify-between gap-4 border-b border-line pb-3">
          <h2 class="font-sans text-[22px] font-semibold tracking-[-0.025em] text-fg">
            {group.category}
          </h2>
          <span class="font-mono text-[12px] text-muted tnum">
            {group.tools.length} {group.tools.length === 1 ? "tool" : "tools"}
          </span>
        </div>
        <div class="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {#each group.tools as tool (tool.slug)}
            <ToolCard {tool} />
          {/each}
        </div>
      </section>
    {/each}
  </div>

  <!-- Inactive tools if any -->
  {#if landing.inactive.length > 0}
    <section class="mt-12 rounded-xl border border-line bg-bg-sunken p-6">
      <h2 class="font-mono text-[12px] uppercase tracking-wider text-muted">
        Inactive, Acquired, or Shut Down ({landing.inactive.length})
      </h2>
      <div class="mt-3 flex flex-wrap gap-2">
        {#each landing.inactive as tool}
          <a href="/tool/{tool.slug}" class="ng-pill text-muted">
            {tool.name} ({tool.status ?? "inactive"})
          </a>
        {/each}
      </div>
    </section>
  {/if}

  <!-- Compact FAQ -->
  {#if landing.faqs.length > 0}
    <section class="mt-14 border-t border-line pt-10">
      <span class="eyebrow">FAQ</span>
      <h2 class="h-section mt-2 text-fg">Common <em>questions</em></h2>
      <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {#each landing.faqs as faq}
          <div class="ng-card p-5">
            <h3 class="font-sans text-[15px] font-semibold text-fg">{faq.q}</h3>
            <p class="mt-2 text-[14px] leading-relaxed text-fg-2">{faq.a}</p>
          </div>
        {/each}
      </div>
    </section>
  {/if}

  <!-- Related collections -->
  {#if landing.related.length > 0}
    <section class="mt-12 border-t border-line pt-10">
      <span class="eyebrow">More Collections</span>
      <div class="mt-4 flex flex-wrap gap-2">
        {#each landing.related as rel}
          <a href={rel.href} class="ng-pill">
            {rel.label} →
          </a>
        {/each}
      </div>
    </section>
  {/if}
  <ArticleHero href="/compare/{landing.slug}" part="related" />
</div>
