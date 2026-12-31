<script lang="ts">
  import { SOCIAL_IMAGE } from "$lib/social";
  import { onMount } from "svelte";
  import type { PageData } from "./$types";
  import { categoryToSlug, getXHandle, isToolInactive, type Tool } from "$lib/data/schema";
  import { formatShortDate } from "$lib/data/dates";
  import ToolCard from "$lib/components/ToolCard.svelte";
  import ToolMark from "$lib/components/ToolMark.svelte";

  export let data: PageData;

  $: t = data.tool as Tool;
  $: xHandle = getXHandle(t.xUrl);
  $: isInactive = isToolInactive(t);
  $: successorTool = (data.successorTool ?? null) as Tool | null;
  $: statusKey = t.status ?? (t.isActive === false ? "inactive" : "active");
  $: isShutDown = statusKey === "shut-down";
  $: isAcquired = statusKey === "acquired";
  $: builderSignal = data.builderSignal;
  $: verSignal = data.verificationSignal;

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

  function formatShares(n: number): string {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + "M";
    if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
    return n.toLocaleString("en-US");
  }

  $: visitUrl = withUtm(t.url);
  $: canonicalUrl = `https://predictiontools.directory/tool/${t.slug}`;

  // Load xembed timeline widget when an X handle is present
  function mountXWidget() {
    if (typeof window === "undefined" || !xHandle) return;
    const existing = document.querySelector('script[data-xembed-widget="true"]');
    if (existing) existing.remove();
    const script = document.createElement("script");
    script.src = "https://xembed-20260323.web.app/widget.js";
    script.async = true;
    script.dataset.xembedWidget = "true";
    document.body.appendChild(script);
  }

  onMount(() => {
    mountXWidget();
  });

  // Copyable badge snippet for makers
  let badgeCopied = false;
  $: badgeSnippet = `<a href="${canonicalUrl}" target="_blank" rel="noopener"><img src="https://predictiontools.directory/badge.svg" alt="Listed on predictiontools.directory" width="248" height="44" /></a>`;

  async function copyToolBadge() {
    try {
      await navigator.clipboard.writeText(badgeSnippet);
      badgeCopied = true;
      setTimeout(() => (badgeCopied = false), 2000);
    } catch {}
  }
</script>

<svelte:head>
  <title>{data.seoTitle}</title>
  <meta name="description" content={data.seoDescription} />
  <link rel="canonical" href={canonicalUrl} />

  <meta property="og:type" content="website" />
  <meta property="og:title" content={data.seoTitle} />
  <meta property="og:description" content={data.seoDescription} />
  <meta property="og:url" content={canonicalUrl} />
  <meta property="og:image" content={SOCIAL_IMAGE} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:site_name" content="predictiontools.directory" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@predictiontools" />
  <meta name="twitter:title" content={data.seoTitle} />
  <meta name="twitter:description" content={data.seoDescription} />
  <meta name="twitter:image" content={SOCIAL_IMAGE} />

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

  <!-- Header with ToolMark serif italic monogram -->
  <header class="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
    <div class="flex max-w-3xl items-start gap-4">
      <div class="pt-1">
        <ToolMark name={t.name} category={t.category} size="lg" />
      </div>
      <div class="min-w-0">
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

        <h1 class="mt-2.5 font-sans text-[32px] sm:text-[44px] font-semibold leading-[1.03] tracking-[-0.04em] text-fg">
          {t.name}
        </h1>
        <p class="mt-2.5 text-[16px] sm:text-[17.5px] leading-relaxed text-fg-2">
          {t.shortDescription}
        </p>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-2.5 lg:pt-2">
      {#if isInactive}
        {#if isAcquired && successorTool}
          <a href="/tool/{successorTool.slug}" class="ng-btn ng-btn-primary">
            View {successorTool.name} →
          </a>
        {/if}
        {#if !isInactive && data.relatedTools && data.relatedTools.length > 0}
          <a
            href="#alternatives"
            class="ng-btn {isAcquired && successorTool ? '' : 'ng-btn-primary'}"
          >
            Active alternatives ↓
          </a>
        {:else if t.category}
          <a
            href="/category/{categoryToSlug(t.category)}"
            class="ng-btn {isAcquired && successorTool ? '' : 'ng-btn-primary'}"
          >
            Browse active {t.category} →
          </a>
        {/if}
        {#if !isShutDown}
          <a
            href={visitUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="ng-btn !text-muted"
          >
            Original URL ↗
          </a>
        {/if}
      {:else}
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
      {/if}
    </div>
  </header>

  {#if isInactive}
    <section
      aria-label="Listing status notice"
      class="mt-6 rounded-2xl border {isAcquired ? 'border-signal/40 bg-signal-wash/60' : 'border-no/30 bg-no/5'} p-5 sm:p-6"
    >
      <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div class="max-w-3xl">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] {isAcquired ? 'text-signal-deep' : 'text-no'}">
              {#if isAcquired}
                Acquired
              {:else if isShutDown}
                Shut down
              {:else}
                Inactive listing
              {/if}
            </span>
            {#if t.lastVerified}
              <span class="font-mono text-[11.5px] text-muted tnum">
                · Last checked {formatShortDate(t.lastVerified)}
              </span>
            {/if}
          </div>
          <p class="mt-2 text-[15px] leading-relaxed text-fg">
            {#if isAcquired && successorTool}
              <strong>{t.name}</strong> was acquired and is now part of
              <a href="/tool/{successorTool.slug}" class="font-semibold text-signal-deep underline underline-offset-4">
                {successorTool.name}
              </a>. Use the successor listing below for current access, pricing, and links.
            {:else if isAcquired && t.acquiredBy}
              <strong>{t.name}</strong> was acquired by <strong>{t.acquiredBy}</strong> and is no longer listed as an active standalone tool.
            {:else if isShutDown}
              <strong>{t.name}</strong> has shut down and is no longer operating. We keep this record for historical reference and link to active alternatives below.
            {:else}
              <strong>{t.name}</strong> is currently marked inactive and may no longer be maintained or reachable. Consider one of the active alternatives below instead.
            {/if}
          </p>
        </div>

        {#if isAcquired && successorTool}
          <a
            href="/tool/{successorTool.slug}"
            class="flex flex-none items-center gap-3 rounded-xl border border-line-strong bg-card px-4 py-3 transition-colors hover:border-fg"
          >
            <ToolMark name={successorTool.name} category={successorTool.category} size="sm" />
            <div class="min-w-0">
              <div class="font-mono text-[10.5px] uppercase tracking-wider text-signal-deep">Successor</div>
              <div class="font-semibold text-[14.5px] text-fg">{successorTool.name} →</div>
            </div>
          </a>
        {/if}
      </div>
    </section>
  {/if}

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

  {#if isInactive && data.relatedTools && data.relatedTools.length > 0}
    <section id="alternatives" class="mt-8 rounded-2xl border border-line bg-bg-sunken/70 p-5 sm:p-6">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span class="eyebrow">Active Alternatives</span>
          <h2 class="mt-1.5 font-sans text-[22px] sm:text-[26px] font-semibold tracking-[-0.03em] text-fg">
            Active tools similar to <em>{t.name}</em>
          </h2>
        </div>
        {#if t.category}
          <a href="/category/{categoryToSlug(t.category)}" class="font-mono text-[12px] text-signal-deep hover:underline">
            All active {t.category} →
          </a>
        {/if}
      </div>
      <div class="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {#each data.relatedTools as related (related.slug)}
          <ToolCard tool={related} />
        {/each}
      </div>
    </section>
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

      <!-- Signals Section (Real live build-time signals + Coming soon) -->
      <section aria-label="Signals" class="ng-card p-6 sm:p-8">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="eyebrow">Signals</span>
          <span class="font-mono text-[11px] text-muted">Verified data only</span>
        </div>

        <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {#if builderSignal}
            <div class="rounded-xl border border-line bg-bg p-4 sm:col-span-2">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2">
                  <span class="h-2 w-2 rounded-full bg-signal"></span>
                  <span class="font-mono text-[11px] font-medium uppercase tracking-wider text-fg">
                    Polymarket Builder Leaderboard (30d)
                  </span>
                </div>
                <span class="font-mono text-[11px] text-muted tnum">
                  Fetched {builderSignal.fetchedAt}
                </span>
              </div>

              <div class="mt-3.5 grid grid-cols-3 gap-3 border-t border-line pt-3.5">
                <div>
                  <div class="font-mono text-[10.5px] uppercase tracking-wider text-muted">30d Rank</div>
                  <div class="mt-1 font-mono text-[20px] font-semibold text-fg tnum">
                    #{builderSignal.rank}
                  </div>
                </div>
                <div>
                  <div class="font-mono text-[10.5px] uppercase tracking-wider text-muted">30d Volume</div>
                  <div class="mt-1 font-mono text-[20px] font-semibold text-fg tnum">
                    {formatShares(builderSignal.volumeShares30d)}
                    <span class="text-[11.5px] font-normal text-muted">shares</span>
                  </div>
                </div>
                <div>
                  <div class="font-mono text-[10.5px] uppercase tracking-wider text-muted">Active Users</div>
                  <div class="mt-1 font-mono text-[20px] font-semibold text-fg tnum">
                    {builderSignal.activeUsers30d !== null ? builderSignal.activeUsers30d.toLocaleString("en-US") : "—"}
                  </div>
                </div>
              </div>

              <p class="mt-3 font-mono text-[11px] text-muted">
                Source: Polymarket Builders API (30d) · Matched as <code class="text-fg-2">{builderSignal.builderName}</code>
              </p>
            </div>
          {/if}

          <!-- Directory Verification & Freshness Signal (all 210 tools) -->
          <div class="rounded-xl border border-line bg-bg p-4">
            <div class="font-mono text-[10.5px] uppercase tracking-wider text-muted">
              Directory Verification
            </div>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="font-mono text-[16px] font-semibold capitalize {isInactive ? 'text-no' : 'text-yes'}">
                {verSignal.status}
              </span>
              <span class="font-mono text-[12px] text-muted tnum">
                · {verSignal.daysSinceVerified === 0 ? "checked today" : `${verSignal.daysSinceVerified}d ago`}
              </span>
            </div>
            <p class="mt-1.5 font-mono text-[11.5px] text-muted tnum">
              Last checked {verSignal.lastVerified}{#if verSignal.addedDate} · Added {verSignal.addedDate}{/if}
            </p>
            {#if verSignal.isGithubRepo}
              <span class="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-0.5 font-mono text-[11px] text-fg-2">
                Open source on GitHub
              </span>
            {/if}
          </div>

          <!-- Future signals placeholder -->
          <div class="flex flex-col justify-between rounded-xl border border-dashed border-line-strong bg-bg/60 p-4">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[10.5px] uppercase tracking-wider text-muted">More Live Signals</span>
                <span class="rounded-full border border-line bg-card px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">
                  Coming soon
                </span>
              </div>
              <p class="mt-2 text-[13px] leading-relaxed text-fg-2">
                Automated uptime checks, on-chain activity, and GitHub release cadence will appear here.
              </p>
            </div>
          </div>
        </div>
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

      <!-- Live X Feed (Neutral ground framed card) -->
      {#if xHandle}
        {#key xHandle}
          <section aria-label="Latest from X" class="overflow-hidden rounded-xl border border-line bg-card shadow-sm">
            <div class="flex items-center justify-between gap-3 border-b border-line bg-bg-sunken px-5 py-3">
              <div class="flex items-center gap-2.5">
                <span class="eyebrow">Latest on X</span>
                <span class="font-mono text-[12px] text-fg">@{xHandle}</span>
              </div>
              <a
                href="https://x.com/{xHandle}"
                target="_blank"
                rel="noopener noreferrer"
                class="font-mono text-[12px] text-signal-deep hover:underline"
              >
                Open on X ↗
              </a>
            </div>
            <div class="min-h-[120px] bg-card">
              <div class="xembed-timeline" data-handle={xHandle}></div>
            </div>
          </section>
        {/key}
      {/if}
    </div>

    <!-- Sidebar -->
    <aside class="space-y-6 lg:col-span-4">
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

      <!-- Featured in (/compare/* collections) -->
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

      <!-- Recent activity (directory history events) -->
      {#if data.activity && data.activity.length > 0}
        <div class="ng-card p-6">
          <span class="eyebrow">Recent Activity</span>
          <ol class="mt-4 space-y-3">
            {#each data.activity as item (item.id)}
              <li class="text-[13.5px] leading-snug text-fg-2">
                <time datetime={item.date} class="font-medium text-fg">{item.dateLabel}</time>: {item.summary}.
                <a
                  href={item.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="ml-1 font-mono text-[11.5px] text-muted underline decoration-line-strong underline-offset-2 hover:text-signal-deep"
                  aria-label="Source for: {item.summary}"
                >{item.sourceLabel} ↗</a>
              </li>
            {/each}
          </ol>
        </div>
      {/if}

      <!-- Maker Badge for this tool -->
      <div class="ng-card p-6">
        <span class="eyebrow">Maker Badge</span>
        <p class="mt-2.5 text-[13px] text-fg-2">
          Built {t.name}? Embed your verified listing badge:
        </p>
        <div class="mt-3">
          <img
            src="/badge.svg"
            alt="Listed on predictiontools.directory"
            width="248"
            height="44"
            class="block max-w-full"
          />
        </div>
        <button type="button" on:click={copyToolBadge} class="ng-btn mt-3.5 w-full !h-8 !text-[12px]">
          {badgeCopied ? "Copied badge HTML ✓" : "Copy badge HTML"}
        </button>
      </div>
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
