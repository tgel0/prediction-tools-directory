<script lang="ts">
  import type { PageData } from "./$types";
  import { categoryToSlug, getXHandle, type Tool } from "$lib/data/schema";
  import ToolCard from "$lib/components/ToolCard.svelte";

  export let data: PageData;

  $: t = data.tool as Tool;
  $: xHandle = getXHandle(t.xUrl);
  $: isInactive = t.isActive === false || (t.status && t.status !== "active");

  function withUtm(url: string): string {
    try {
      const parsed = new URL(url);
      if (!parsed.searchParams.has("utm_source")) {
        parsed.searchParams.set("utm_source", "predictiontools.directory");
      }
      return parsed.toString();
    } catch {
      return url;
    }
  }

  $: visitUrl = withUtm(t.url);
  $: canonicalUrl = `https://predictiontools.directory/tool/${t.slug}`;
</script>

<svelte:head>
  <title>{data.seoTitle}</title>
  <meta name="description" content={data.seoDescription} />
  <link rel="canonical" href={canonicalUrl} />

  <meta property="og:type" content="website" />
  <meta property="og:title" content={data.seoTitle} />
  <meta property="og:description" content={data.seoDescription} />
  <meta property="og:url" content={canonicalUrl} />
  <meta property="og:image" content="https://predictiontools.directory/og-image.png" />
  <meta property="og:site_name" content="predictiontools.directory" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@predictiontools" />
  <meta name="twitter:title" content={data.seoTitle} />
  <meta name="twitter:description" content={data.seoDescription} />
  <meta name="twitter:image" content="https://predictiontools.directory/og-image.png" />

  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": t.name,
    "description": t.description,
    "url": t.url,
    "applicationCategory": t.category,
    "operatingSystem": t.platform && t.platform.length > 0 ? t.platform.join(", ") : "Web"
  })}</script>`}
</svelte:head>

<div class="ng-wrap py-8 sm:py-12">
  <!-- Breadcrumb -->
  <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 font-mono text-[12px] text-muted">
    <a href="/" class="hover:text-fg transition-colors">Directory</a>
    <span>/</span>
    {#if t.category}
      <a href="/category/{categoryToSlug(t.category)}" class="hover:text-fg transition-colors">
        {t.category}
      </a>
      <span>/</span>
    {/if}
    <span class="text-fg">{t.name}</span>
  </nav>

  <!-- Header -->
  <header class="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
    <div class="max-w-3xl">
      <div class="flex flex-wrap items-center gap-2.5">
        {#if t.category}
          <a
            href="/category/{categoryToSlug(t.category)}"
            class="rounded-full border border-line bg-card px-2.5 py-0.5 font-mono text-[11px] text-fg-2 hover:border-line-strong"
          >
            {t.category}
          </a>
        {/if}
        {#if isInactive}
          <span class="rounded-full border border-no/30 bg-no/10 px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-no">
            {t.status ?? "inactive"}
          </span>
        {:else}
          <span class="inline-flex items-center gap-1.5 rounded-full border border-yes/30 bg-yes/10 px-2.5 py-0.5 font-mono text-[11px] text-yes">
            <span class="h-1.5 w-1.5 rounded-full bg-yes"></span>
            Active
          </span>
        {/if}
        {#if xHandle}
          <a
            href="https://x.com/{xHandle}"
            target="_blank"
            rel="noopener noreferrer"
            class="font-mono text-[12.5px] text-muted hover:text-signal-deep transition-colors"
          >
            @{xHandle}
          </a>
        {/if}
      </div>

      <h1 class="mt-3 font-sans text-[34px] sm:text-[46px] font-semibold leading-[1.02] tracking-[-0.04em] text-fg">
        {t.name}
      </h1>
      <p class="mt-3 text-[16px] sm:text-[18px] leading-relaxed text-fg-2">
        {t.shortDescription}
      </p>
    </div>

    <!-- Primary CTAs -->
    <div class="flex flex-wrap items-center gap-2.5 lg:pt-2">
      <a
        href={visitUrl}
        target="_blank"
        rel="noopener noreferrer"
        class="ng-btn ng-btn-primary"
      >
        Visit {t.websiteName || "website"} ↗
      </a>
      {#if xHandle}
        <a
          href="https://x.com/{xHandle}"
          target="_blank"
          rel="noopener noreferrer"
          class="ng-btn"
        >
          Follow @{xHandle}
        </a>
      {/if}
    </div>
  </header>

  <!-- Tabular Spec Strip -->
  <section
    aria-label="Tool specifications"
    class="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-5"
  >
    <div class="bg-card p-4">
      <div class="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">Status</div>
      <div class="mt-1 font-mono text-[13.5px] font-medium text-fg capitalize">
        {t.status ?? (t.isActive === false ? "Inactive" : "Active")}
      </div>
    </div>

    <div class="bg-card p-4">
      <div class="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">Markets</div>
      <div class="mt-1 font-mono text-[13px] font-medium text-fg">
        {t.supportedMarkets && t.supportedMarkets.length > 0 ? t.supportedMarkets.join(", ") : "General"}
      </div>
    </div>

    <div class="bg-card p-4">
      <div class="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">Pricing</div>
      <div class="mt-1 font-mono text-[13.5px] font-medium text-fg">
        {t.pricing ?? "Not listed"}
      </div>
    </div>

    <div class="bg-card p-4">
      <div class="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">Access</div>
      <div class="mt-1 font-mono text-[13.5px] font-medium text-fg">
        {t.access ?? "Public"}
      </div>
    </div>

    <div class="col-span-2 bg-card p-4 sm:col-span-1">
      <div class="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">Last Verified</div>
      <div class="mt-1 font-mono text-[13.5px] font-medium text-fg tnum">
        {t.lastVerified ?? t.addedDate ?? "—"}
      </div>
    </div>
  </section>

  {#if t.acquiredBy}
    <div class="mt-5 rounded-xl border border-line-strong bg-bg-sunken px-4 py-3 text-[13.5px] text-fg-2">
      <strong class="font-semibold text-fg">Acquisition note:</strong> Acquired by {t.acquiredBy}.
    </div>
  {/if}

  <!-- Main 2-column content -->
  <div class="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
    <div class="space-y-8 lg:col-span-8">
      <!-- Overview -->
      <section class="ng-card p-6 sm:p-8">
        <span class="eyebrow">Overview</span>
        <p class="mt-4 text-[15.5px] leading-relaxed text-fg-2">
          {data.intro}
        </p>

        {#if t.links && t.links.length > 0}
          <div class="mt-5 flex flex-wrap gap-2.5 border-t border-line pt-4">
            {#each t.links as extraLink}
              <a
                href={extraLink.url}
                target="_blank"
                rel="noopener noreferrer"
                class="ng-pill hover:border-fg"
              >
                {extraLink.label} ↗
              </a>
            {/each}
          </div>
        {/if}
      </section>

      <!-- Features -->
      {#if t.features && t.features.length > 0}
        <section class="ng-card p-6 sm:p-8">
          <span class="eyebrow">Key Capabilities</span>
          <ul class="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {#each t.features as feature}
              <li class="flex items-start gap-2.5 text-[14.5px] text-fg-2">
                <span class="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-signal"></span>
                <span>{feature}</span>
              </li>
            {/each}
          </ul>
        </section>
      {/if}

      <!-- Good for / Not good for -->
      {#if (t.goodFor && t.goodFor.length > 0) || (t.notGoodFor && t.notGoodFor.length > 0)}
        <section class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {#if t.goodFor && t.goodFor.length > 0}
            <div class="ng-card p-6">
              <div class="font-mono text-[11px] uppercase tracking-wider text-yes">Good for</div>
              <ul class="mt-3 space-y-2 text-[14px] text-fg-2">
                {#each t.goodFor as item}
                  <li class="flex items-start gap-2">
                    <span class="text-yes">✓</span>
                    <span>{item}</span>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
          {#if t.notGoodFor && t.notGoodFor.length > 0}
            <div class="ng-card p-6">
              <div class="font-mono text-[11px] uppercase tracking-wider text-no">Keep in mind</div>
              <ul class="mt-3 space-y-2 text-[14px] text-fg-2">
                {#each t.notGoodFor as item}
                  <li class="flex items-start gap-2">
                    <span class="text-no">–</span>
                    <span>{item}</span>
                  </li>
                {/each}
              </ul>
            </div>
          {/if}
        </section>
      {/if}

      <!-- Additional details -->
      {#if t.pricingDetails || t.eligibility || t.apiAccess}
        <section class="ng-card divide-y divide-line overflow-hidden">
          {#if t.pricingDetails}
            <div class="p-6">
              <div class="font-mono text-[11px] uppercase tracking-wider text-muted">Pricing Details</div>
              <p class="mt-2 text-[14.5px] leading-relaxed text-fg-2">{t.pricingDetails}</p>
            </div>
          {/if}
          {#if t.eligibility}
            <div class="p-6">
              <div class="font-mono text-[11px] uppercase tracking-wider text-muted">Eligibility &amp; Access</div>
              <p class="mt-2 text-[14.5px] leading-relaxed text-fg-2">{t.eligibility}</p>
            </div>
          {/if}
          {#if t.apiAccess}
            <div class="p-6">
              <div class="font-mono text-[11px] uppercase tracking-wider text-muted">API Access</div>
              <p class="mt-2 text-[14.5px] leading-relaxed text-fg-2">{t.apiAccess}</p>
            </div>
          {/if}
        </section>
      {/if}
    </div>

    <!-- Sidebar -->
    <aside class="space-y-6 lg:col-span-4">
      <!-- Details ledger -->
      <div class="ng-card p-6">
        <span class="eyebrow">Record Details</span>
        <dl class="mt-4 divide-y divide-line text-[13.5px]">
          <div class="flex items-center justify-between gap-3 py-2.5">
            <dt class="font-mono text-[12px] text-muted">Website</dt>
            <dd class="truncate">
              <a href={visitUrl} target="_blank" rel="noopener noreferrer" class="font-mono text-[12.5px] text-signal-deep hover:underline">
                {t.websiteName || new URL(t.url).hostname.replace(/^www\./, "")} ↗
              </a>
            </dd>
          </div>
          {#if xHandle}
            <div class="flex items-center justify-between gap-3 py-2.5">
              <dt class="font-mono text-[12px] text-muted">Maker X</dt>
              <dd>
                <a href="https://x.com/{xHandle}" target="_blank" rel="noopener noreferrer" class="font-mono text-[12.5px] text-fg hover:text-signal-deep">
                  @{xHandle}
                </a>
              </dd>
            </div>
          {/if}
          {#if t.platform && t.platform.length > 0}
            <div class="flex items-center justify-between gap-3 py-2.5">
              <dt class="font-mono text-[12px] text-muted">Platforms</dt>
              <dd class="text-right font-mono text-[12.5px] text-fg">{t.platform.join(", ")}</dd>
            </div>
          {/if}
          {#if t.blockchain && t.blockchain.length > 0}
            <div class="flex items-center justify-between gap-3 py-2.5">
              <dt class="font-mono text-[12px] text-muted">Networks</dt>
              <dd class="text-right font-mono text-[12.5px] text-fg">{t.blockchain.join(", ")}</dd>
            </div>
          {/if}
          {#if t.addedDate}
            <div class="flex items-center justify-between gap-3 py-2.5">
              <dt class="font-mono text-[12px] text-muted">Added</dt>
              <dd class="font-mono text-[12.5px] text-fg tnum">{t.addedDate}</dd>
            </div>
          {/if}
          {#if t.lastVerified}
            <div class="flex items-center justify-between gap-3 py-2.5">
              <dt class="font-mono text-[12px] text-muted">Last verified</dt>
              <dd class="font-mono text-[12.5px] text-fg tnum">{t.lastVerified}</dd>
            </div>
          {/if}
        </dl>

        {#if t.tags && t.tags.length > 0}
          <div class="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-4">
            {#each t.tags as tag}
              <span class="rounded bg-bg-sunken px-2 py-0.5 font-mono text-[11px] text-muted">
                #{tag}
              </span>
            {/each}
          </div>
        {/if}

        <div class="mt-5 border-t border-line pt-4 font-mono text-[11.5px] text-muted">
          Spot outdated info?
          <a
            href="mailto:support@predictiontools.directory?subject=Update%20request:%20{encodeURIComponent(t.name)}"
            class="text-signal-deep hover:underline"
          >
            Request an edit →
          </a>
        </div>
      </div>

      <!-- Featured in (/best/* collections) -->
      {#if data.bestLinks && data.bestLinks.length > 0}
        <div class="ng-card p-6">
          <span class="eyebrow">Featured In</span>
          <ul class="mt-4 space-y-2">
            {#each data.bestLinks as link}
              <li>
                <a
                  href={link.href}
                  class="flex items-center justify-between gap-2 rounded-lg border border-line bg-bg px-3.5 py-2.5 text-[13.5px] font-medium text-fg transition-colors hover:border-line-strong hover:text-signal-deep"
                >
                  <span>{link.label}</span>
                  <span class="font-mono text-muted">→</span>
                </a>
              </li>
            {/each}
          </ul>
        </div>
      {/if}

      <!-- Compare / Alternatives links -->
      {#if (data.compareLinks && data.compareLinks.length > 0) || (data.alternativesLinks && data.alternativesLinks.length > 0)}
        <div class="ng-card p-6">
          <span class="eyebrow">Comparisons</span>
          <ul class="mt-4 space-y-2">
            {#each data.compareLinks ?? [] as link}
              <li>
                <a
                  href={link.href}
                  class="flex items-center justify-between gap-2 rounded-lg border border-line bg-bg px-3.5 py-2.5 text-[13.5px] font-medium text-fg hover:border-line-strong hover:text-signal-deep"
                >
                  <span>{link.label}</span>
                  <span class="font-mono text-muted">→</span>
                </a>
              </li>
            {/each}
            {#each data.alternativesLinks ?? [] as link}
              <li>
                <a
                  href={link.href}
                  class="flex items-center justify-between gap-2 rounded-lg border border-line bg-bg px-3.5 py-2.5 text-[13.5px] font-medium text-fg hover:border-line-strong hover:text-signal-deep"
                >
                  <span>{link.label}</span>
                  <span class="font-mono text-muted">→</span>
                </a>
              </li>
            {/each}
          </ul>
        </div>
      {/if}
    </aside>
  </div>

  <!-- Similar Tools -->
  {#if data.relatedTools && data.relatedTools.length > 0}
    <section class="mt-14 border-t border-line pt-12">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span class="eyebrow">Keep Exploring</span>
          <h2 class="h-section mt-2 text-fg">Similar <em>tools</em></h2>
        </div>
        {#if t.category}
          <a href="/category/{categoryToSlug(t.category)}" class="font-mono text-[12.5px] text-signal-deep hover:underline">
            All {t.category} →
          </a>
        {/if}
      </div>

      <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {#each data.relatedTools as related (related.slug)}
          <ToolCard tool={related} />
        {/each}
      </div>
    </section>
  {/if}
</div>
