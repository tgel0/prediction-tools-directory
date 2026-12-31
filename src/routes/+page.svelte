<script lang="ts">
  import { SOCIAL_IMAGE } from "$lib/social";
  import { onMount } from "svelte";
  import { goto } from "$app/navigation";
  import toolsData from "$lib/data/tools.json";
  import categoriesData from "$lib/data/categories.json";
  import ToolCard from "$lib/components/ToolCard.svelte";
  import ToolMark from "$lib/components/ToolMark.svelte";
  import GitHubIcon from "$lib/components/GitHubIcon.svelte";
  import {
    CATEGORIES,
    PRICING_OPTIONS,
    categoryToSlug,
    getXHandle,
    isToolActive,
    type Tool
  } from "$lib/data/schema";
  import { sortCategoryListings } from "$lib/data/listing-order";
  import { searchTools } from "$lib/data/search";
  import { formatRelativeDay, formatUpdatedLabel } from "$lib/data/dates";
  import ArticleCard from "$lib/components/ArticleCard.svelte";
  import { articleByHref, articlesIn, type Article } from "$lib/data/articles";

  // Toggle to re-enable the inline homepage sponsor callout later.
  const SHOW_SPONSOR_SLOT = false;

  const compareArticles = articlesIn("compare");
  const researchArticles = articlesIn("research");
  const homeArticles = [
    "/compare/polymarket-vs-kalshi",
    "/compare/prediction-market-aggregators",
    "/compare/prediction-market-platforms",
    "/research/prediction-markets"
  ]
    .map((href) => articleByHref(href))
    .filter((a): a is Article => Boolean(a));

  const allTools = toolsData as unknown as Tool[];
  const categoryDescriptions: Record<string, string> = categoriesData;

  const activeTools = allTools.filter(isToolActive);
  const totalCount = allTools.length;
  const activeCount = activeTools.length;

  const latestVerified = allTools
    .map((t) => t.lastVerified ?? t.addedDate ?? "")
    .filter(Boolean)
    .sort()
    .pop() ?? "2026-12-30";

  const latestAdded = allTools
    .map((t) => t.addedDate ?? "")
    .filter(Boolean)
    .sort()
    .pop() ?? "2026-12-30";

  const latestDateMs = new Date(latestAdded + "T00:00:00Z").getTime();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const isNewThisWeek = (t: Tool) => {
    if (!t.addedDate) return false;
    const ms = new Date(t.addedDate + "T00:00:00Z").getTime();
    return !Number.isNaN(ms) && latestDateMs - ms <= sevenDaysMs;
  };

  const recentTools = [...allTools]
    .sort((a, b) => {
      const d = (b.addedDate ?? "").localeCompare(a.addedDate ?? "");
      if (d !== 0) return d;
      return a.name.localeCompare(b.name);
    })
    .slice(0, 10);

  const newThisWeekCount = allTools.filter(isNewThisWeek).length;

  // Venue counts from supportedMarkets
  const venueMap = new Map<string, number>();
  for (const t of allTools) {
    for (const m of t.supportedMarkets ?? []) {
      venueMap.set(m, (venueMap.get(m) ?? 0) + 1);
    }
  }
  const allVenues = [...venueMap.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));

  const topVenues = allVenues.slice(0, 8);
  const PRIMARY_VENUE_NAMES = ["Polymarket", "Kalshi"];
  const primaryVenues = PRIMARY_VENUE_NAMES.map((name) => ({
    name,
    count: venueMap.get(name) ?? 0
  })).filter((v) => v.count > 0);
  const extraVenues = topVenues.filter((v) => !PRIMARY_VENUE_NAMES.includes(v.name));

  let showMoreVenues = false;

  // Slug helpers for clean, shareable URL parameters
  const toSlug = (value: string) =>
    value
      .toLowerCase()
      .replace(/&/g, " ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const CATEGORY_ALIASES: Record<string, string> = {
    platforms: "Platforms",
    terminals: "Trading Terminals",
    "trading-terminals": "Trading Terminals",
    bots: "AI Agents & Bots",
    agents: "AI Agents & Bots",
    "ai-agents-bots": "AI Agents & Bots",
    analytics: "Data & Analytics",
    data: "Data & Analytics",
    "data-analytics": "Data & Analytics",
    news: "News & Signals",
    signals: "News & Signals",
    "news-signals": "News & Signals",
    apis: "Infrastructure & APIs",
    api: "Infrastructure & APIs",
    infrastructure: "Infrastructure & APIs",
    "infrastructure-apis": "Infrastructure & APIs"
  };

  function resolveVenueParam(param: string | null): string {
    if (!param) return "All";
    const key = toSlug(param);
    const match = allVenues.find((v) => toSlug(v.name) === key || v.name.toLowerCase() === param.toLowerCase());
    return match ? match.name : "All";
  }

  function resolveCategoryParam(param: string | null): string {
    if (!param) return "All";
    const key = toSlug(param);
    if (CATEGORY_ALIASES[key]) return CATEGORY_ALIASES[key];
    const match = CATEGORIES.find((c) => categoryToSlug(c) === key || c.toLowerCase() === param.toLowerCase());
    return match ?? "All";
  }

  function resolvePricingParam(param: string | null): string {
    if (!param) return "All";
    const key = param.trim().toLowerCase();
    const match = PRICING_OPTIONS.find((p) => p.toLowerCase() === key);
    return match ?? "All";
  }

  // Category breakdown (with reconciled active counts)
  const categoryStats = CATEGORIES.map((name) => {
    const items = allTools.filter((t) => t.category === name);
    const activeInCat = items.filter(isToolActive).length;
    const newCount = items.filter(isNewThisWeek).length;
    const share = totalCount > 0 ? (items.length / totalCount) * 100 : 0;
    return {
      name,
      slug: categoryToSlug(name),
      count: items.length,
      activeCount: activeInCat,
      newCount,
      share,
      description: categoryDescriptions[name] ?? ""
    };
  }).sort((a, b) => b.count - a.count);

  // Client-hydrated date for relative labels ("Updated today", "Updated yesterday")
  let clientNow: Date | undefined = undefined;
  $: updatedLabel = formatUpdatedLabel(latestVerified, clientNow);

  // Hero instant search (shared ranking with Command Palette)
  let heroQuery = "";
  let heroFocused = false;
  let heroSelectedIndex = 0;

  $: heroMatches = heroQuery.trim() ? searchTools(allTools, heroQuery, 7) : [];

  $: if (heroSelectedIndex >= heroMatches.length) {
    heroSelectedIndex = Math.max(0, heroMatches.length - 1);
  }

  function handleHeroKeydown(e: KeyboardEvent) {
    if (!heroMatches.length) {
      if (e.key === "Escape") heroFocused = false;
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      heroSelectedIndex = (heroSelectedIndex + 1) % heroMatches.length;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      heroSelectedIndex = (heroSelectedIndex - 1 + heroMatches.length) % heroMatches.length;
    } else if (e.key === "Enter") {
      e.preventDefault();
      goto(`/tool/${heroMatches[heroSelectedIndex].slug}`);
    } else if (e.key === "Escape") {
      heroFocused = false;
    }
  }

  // Interactive directory filters (synced with URL query params)
  let selectedVenue = "All";
  let selectedCategory = "All";
  let selectedPricing = "All";
  let directoryQuery = "";
  let showAllDirectory = false;

  function readStateFromUrl() {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    selectedVenue = resolveVenueParam(params.get("venue"));
    selectedCategory = resolveCategoryParam(params.get("category"));
    selectedPricing = resolvePricingParam(params.get("pricing"));
    directoryQuery = (params.get("q") ?? "").trim();
    if (selectedVenue !== "All" && !PRIMARY_VENUE_NAMES.includes(selectedVenue)) {
      showMoreVenues = true;
    }
  }

  function writeStateToUrl(mode: "push" | "replace" = "push") {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (selectedVenue !== "All") params.set("venue", toSlug(selectedVenue));
    if (selectedCategory !== "All") params.set("category", categoryToSlug(selectedCategory));
    if (selectedPricing !== "All") params.set("pricing", selectedPricing.toLowerCase());
    if (directoryQuery.trim()) params.set("q", directoryQuery.trim());

    const qs = params.toString();
    const nextUrl = window.location.pathname + (qs ? `?${qs}` : "") + window.location.hash;
    const currentUrl = window.location.pathname + window.location.search + window.location.hash;
    if (nextUrl === currentUrl) return;

    if (mode === "replace") {
      window.history.replaceState(window.history.state, "", nextUrl);
    } else {
      window.history.pushState(window.history.state, "", nextUrl);
    }
  }

  onMount(() => {
    clientNow = new Date();
    readStateFromUrl();

    const onPopState = () => {
      readStateFromUrl();
      showAllDirectory = false;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  });

  $: filteredDirectory = allTools.filter((t) => {
    if (selectedVenue !== "All" && !(t.supportedMarkets ?? []).includes(selectedVenue)) {
      return false;
    }
    if (selectedCategory !== "All" && t.category !== selectedCategory) {
      return false;
    }
    if (selectedPricing !== "All" && (t.pricing ?? "").toLowerCase() !== selectedPricing.toLowerCase()) {
      return false;
    }
    return true;
  });

  // When a text query is active, rank by shared search intent; otherwise use automatic category listing order.
  $: directoryTools = directoryQuery.trim()
    ? searchTools(filteredDirectory, directoryQuery)
    : sortCategoryListings(filteredDirectory);

  $: visibleDirectory = showAllDirectory ? directoryTools : directoryTools.slice(0, 12);
  $: hasActiveFilters =
    selectedVenue !== "All" ||
    selectedCategory !== "All" ||
    selectedPricing !== "All" ||
    directoryQuery.trim().length > 0;

  function selectVenueFilter(venue: string, shouldScroll = true) {
    selectedVenue = venue;
    showAllDirectory = false;
    writeStateToUrl("push");
    if (shouldScroll && venue !== "All") {
      const el = document.getElementById("directory");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function selectCategoryFilter(category: string) {
    selectedCategory = category;
    showAllDirectory = false;
    writeStateToUrl("push");
  }

  function selectPricingFilter(pricing: string) {
    selectedPricing = pricing;
    showAllDirectory = false;
    writeStateToUrl("push");
  }

  function clearAllFilters() {
    selectedVenue = "All";
    selectedCategory = "All";
    selectedPricing = "All";
    directoryQuery = "";
    showAllDirectory = false;
    writeStateToUrl("push");
  }

  function applyHeroQueryToDirectory() {
    directoryQuery = heroQuery.trim();
    heroFocused = false;
    showAllDirectory = false;
    writeStateToUrl("push");
    const el = document.getElementById("directory");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Newsletter form (double opt-in via the Firebase Function behind /api/subscribe)
  let newsletterEmail = "";
  let newsletterWebsite = ""; // honeypot: hidden from people, filled by bots
  let newsletterTopics = { weekly: true, monthly: false, research: false };
  let newsletterStatus: "idle" | "sending" | "submitted" | "error" = "idle";
  let newsletterMessage = "";
  const NEWSLETTER_ENDPOINT = "/api/subscribe";
  const NEWSLETTER_UNAVAILABLE =
    "Newsletter signup isn't available yet. Please try again later, or email support@predictiontools.directory.";

  async function handleNewsletterSubmit() {
    const email = newsletterEmail.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newsletterStatus = "error";
      newsletterMessage = "Please enter a valid email address.";
      return;
    }
    const topics = (Object.keys(newsletterTopics) as (keyof typeof newsletterTopics)[]).filter(
      (k) => newsletterTopics[k]
    );
    if (topics.length === 0) {
      newsletterStatus = "error";
      newsletterMessage = "Please choose at least one topic.";
      return;
    }
    newsletterStatus = "sending";
    newsletterMessage = "";
    try {
      const res = await fetch(NEWSLETTER_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, topics, website: newsletterWebsite })
      });
      const isJson = (res.headers.get("content-type") || "").includes("application/json");
      if (res.ok && isJson) {
        newsletterStatus = "submitted";
        newsletterMessage = "Almost done: check your inbox and click the confirmation link.";
        newsletterEmail = "";
        return;
      }
      newsletterStatus = "error";
      if (res.status === 400 && isJson) {
        const data = await res.json().catch(() => ({}));
        newsletterMessage =
          data?.error === "invalid_topics"
            ? "Please choose at least one topic."
            : "Please enter a valid email address.";
      } else if (res.status === 429) {
        newsletterMessage = "Too many attempts. Please try again in a few minutes.";
      } else {
        newsletterMessage = NEWSLETTER_UNAVAILABLE;
      }
    } catch {
      newsletterStatus = "error";
      newsletterMessage = NEWSLETTER_UNAVAILABLE;
    }
  }

  const pageTitle = "Prediction Market Tools Directory — Polymarket, Kalshi & More | predictiontools.directory";
  const pageDescription = `Discover ${totalCount} hand-verified prediction market tools: trading terminals, analytics dashboards, AI bots, aggregators, and APIs for Polymarket, Kalshi, Manifold, and more.`;
</script>

<svelte:head>
  <title>{pageTitle}</title>
  <meta name="description" content={pageDescription} />
  <link rel="canonical" href="https://predictiontools.directory/" />

  <meta property="og:type" content="website" />
  <meta property="og:title" content={pageTitle} />
  <meta property="og:description" content={pageDescription} />
  <meta property="og:url" content="https://predictiontools.directory/" />
  <meta property="og:image" content={SOCIAL_IMAGE} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:site_name" content="predictiontools.directory" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@predictiontools" />
  <meta name="twitter:title" content={pageTitle} />
  <meta name="twitter:description" content={pageDescription} />
  <meta name="twitter:image" content={SOCIAL_IMAGE} />

  {@html `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "predictiontools.directory",
    "url": "https://predictiontools.directory/",
    "description": pageDescription,
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://predictiontools.directory/?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  })}</script>`}
</svelte:head>

<!-- Hero -->
<section class="border-b border-line">
  <div class="ng-wrap py-10 sm:py-14 lg:py-18">
    <!-- Prominent metadata bar (no "Index" intro word, human-readable relative date) -->
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span class="inline-flex items-center gap-2 font-mono text-[12.5px] sm:text-[13px] font-medium text-fg-2 tnum">
        <span class="h-2 w-2 rounded-full bg-signal"></span>
        <span><strong class="font-semibold text-fg">{totalCount}</strong> tools ({activeCount} active)</span>
        <span class="text-line-strong" aria-hidden="true">·</span>
        <span>{updatedLabel}</span>
      </span>
      {#if newThisWeekCount > 0}
        <a
          href="#recent"
          class="inline-flex items-center gap-1 rounded-full bg-signal-wash px-2.5 py-0.5 font-mono text-[11.5px] font-medium text-signal-deep tnum hover:opacity-90 transition-opacity"
        >
          +{newThisWeekCount} new this week
        </a>
      {/if}
    </div>

    <div class="mt-5 max-w-4xl">
      <h1 class="h-display text-fg">
        Every tool for trading <em>the future.</em>
      </h1>
      <p class="mt-5 max-w-2xl text-[16px] sm:text-[18px] leading-relaxed text-fg-2">
        An independent open-source directory of prediction market tools. Discover, compare, and explore the ecosystem.
      </p>

      <!-- Hero instant search — aligned directly with the hero stack -->
      <div class="mt-7 max-w-xl">
        <div class="relative">
          <div class="flex items-center gap-2.5 rounded-xl border border-line-strong bg-card px-3.5 py-2.5 shadow-sm focus-within:border-fg">
            <svg class="h-4 w-4 flex-none text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              type="text"
              bind:value={heroQuery}
              on:focus={() => (heroFocused = true)}
              on:blur={() => setTimeout(() => (heroFocused = false), 150)}
              on:keydown={handleHeroKeydown}
              placeholder="Find a tool, venue, or @handle…"
              aria-label="Quick search prediction market tools"
              class="w-full min-w-0 bg-transparent text-[14.5px] text-fg placeholder:text-muted focus:outline-none"
            />
            {#if heroQuery}
              <button
                type="button"
                on:click={() => (heroQuery = "")}
                aria-label="Clear search"
                class="font-mono text-xs text-muted hover:text-fg"
              >
                ×
              </button>
            {:else}
              <kbd class="hidden sm:inline-block rounded border border-line bg-bg-sunken px-1.5 py-0.5 font-mono text-[10.5px] text-muted">
                /
              </kbd>
            {/if}
          </div>

          {#if heroFocused && heroQuery.trim().length > 0}
            <div class="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-line-strong bg-card shadow-xl">
              {#if heroMatches.length === 0}
                <div class="px-4 py-4 text-sm text-muted">No tools matched "{heroQuery}".</div>
              {:else}
                <ul class="divide-y divide-line">
                  {#each heroMatches as match, i (match.slug)}
                    <li>
                      <a
                        href="/tool/{match.slug}"
                        class="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm transition-colors {i === heroSelectedIndex ? 'bg-bg-sunken' : 'hover:bg-bg-sunken'}"
                      >
                        <div class="flex min-w-0 items-center gap-2.5">
                          <ToolMark name={match.name} category={match.category} size="sm" />
                          <div class="min-w-0">
                            <div class="truncate font-medium text-fg">{match.name}</div>
                            <div class="truncate text-xs text-muted">{match.shortDescription}</div>
                          </div>
                        </div>
                        <span class="flex-none font-mono text-[11px] text-muted">{match.category}</span>
                      </a>
                    </li>
                  {/each}
                </ul>
                <div class="border-t border-line bg-bg-sunken px-3.5 py-2 text-right">
                  <button
                    type="button"
                    on:mousedown|preventDefault={applyHeroQueryToDirectory}
                    class="font-mono text-[11.5px] text-signal-deep hover:underline"
                  >
                    Filter directory for "{heroQuery.trim()}" ↓
                  </button>
                </div>
              {/if}
            </div>
          {/if}
        </div>
      </div>
    </div>

    <!-- Compact venue filter pills: All venues, Polymarket, Kalshi, + More -->
    <div class="mt-6 flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-pressed={selectedVenue === "All"}
        on:click={() => selectVenueFilter("All", false)}
        class="ng-pill tnum"
      >
        All venues <span class="font-mono text-[11.5px] opacity-70">{totalCount}</span>
      </button>
      {#each primaryVenues as venue}
        <button
          type="button"
          aria-pressed={selectedVenue === venue.name}
          on:click={() => selectVenueFilter(venue.name)}
          class="ng-pill tnum"
        >
          {venue.name} <span class="font-mono text-[11.5px] opacity-70">{venue.count}</span>
        </button>
      {/each}
      {#if showMoreVenues}
        {#each extraVenues as venue}
          <button
            type="button"
            aria-pressed={selectedVenue === venue.name}
            on:click={() => selectVenueFilter(venue.name)}
            class="ng-pill tnum"
          >
            {venue.name} <span class="font-mono text-[11.5px] opacity-70">{venue.count}</span>
          </button>
        {/each}
      {/if}
      {#if extraVenues.length > 0}
        <button
          type="button"
          aria-expanded={showMoreVenues}
          on:click={() => (showMoreVenues = !showMoreVenues)}
          class="ng-pill font-mono !text-[12px] text-muted"
        >
          {showMoreVenues ? "Less" : `More +${extraVenues.length}`}
        </button>
      {/if}
    </div>
  </div>
</section>

<!-- Sponsor Slot (hidden for now; flip SHOW_SPONSOR_SLOT to true to restore) -->
{#if SHOW_SPONSOR_SLOT}
  <section class="ng-wrap pt-8">
    <div class="flex flex-col justify-between gap-4 rounded-xl border border-dashed border-line-strong bg-card/70 px-5 py-4 sm:flex-row sm:items-center">
      <div class="flex items-start gap-3">
        <span class="mt-0.5 flex-none rounded bg-signal-wash px-2 py-0.5 font-mono text-[10.5px] font-medium uppercase tracking-wider text-signal-deep">
          Sponsor
        </span>
        <p class="text-[14px] text-fg-2">
          <strong class="font-semibold text-fg">Feature your tool here</strong> — reach prediction market traders, quants, and builders across the directory and weekly digest.
        </p>
      </div>
      <a
        href="mailto:support@predictiontools.directory?subject=Sponsor%20predictiontools.directory"
        class="ng-btn flex-none !h-8 !px-3.5 !text-[13px]"
      >
        Inquire →
      </a>
    </div>
  </section>
{/if}

<!-- New this week (prototype responsive grid — zero horizontal scroll, 5 rows on mobile) -->
<section id="recent" class="ng-wrap pt-10 sm:pt-14">
  <div class="flex flex-wrap items-end justify-between gap-4">
    <div>
      <span class="eyebrow">Recently Added &amp; Verified</span>
      <h2 class="h-section mt-2 text-fg">New this <em>week</em></h2>
    </div>
    <div class="flex items-center gap-3 font-mono text-[12px] text-muted">
      <a href="/rss.xml" class="hover:text-signal-deep transition-colors">RSS feed →</a>
      <span>·</span>
      <a href="#directory" class="hover:text-fg transition-colors">All {totalCount} tools →</a>
    </div>
  </div>

  <div class="recent-ledger mt-6" role="table" aria-label="Recently added tools">
    <div class="r-tr r-th" role="row">
      <span role="columnheader">Tool</span>
      <span role="columnheader">Category</span>
      <span role="columnheader">Works with</span>
      <span role="columnheader">Pricing</span>
      <span role="columnheader" class="text-right">Added</span>
    </div>
    {#each recentTools as tool, idx (tool.slug)}
      {@const handle = getXHandle(tool.xUrl)}
      {@const addedRel = formatRelativeDay(tool.addedDate, clientNow)}
      <a
        href="/tool/{tool.slug}"
        role="row"
        class="r-tr group {idx >= 5 ? 'r-mobile-extra' : ''}"
      >
        <div class="r-tool" role="cell">
          <ToolMark name={tool.name} category={tool.category} size="sm" />
          <div class="min-w-0 flex-1">
            <div class="flex items-baseline gap-2 min-w-0">
              <span class="truncate font-medium text-fg group-hover:text-signal-deep transition-colors">
                {tool.name}
              </span>
              {#if handle}
                <span class="hidden sm:inline flex-none font-mono text-[11.5px] text-muted">@{handle}</span>
              {/if}
            </div>
            <p class="mt-0.5 truncate text-[12.5px] text-muted">
              {tool.shortDescription}
            </p>
          </div>
        </div>
        <span class="r-cat" role="cell">{tool.category}</span>
        <span class="r-markets" role="cell">
          {#each (tool.supportedMarkets ?? []).slice(0, 3) as market}
            <span class="rounded bg-bg-sunken px-1.5 py-0.5 font-mono text-[11px] text-fg-2">
              {market}
            </span>
          {/each}
          {#if (tool.supportedMarkets ?? []).length > 3}
            <span class="rounded bg-bg-sunken px-1.5 py-0.5 font-mono text-[11px] text-muted">
              +{(tool.supportedMarkets ?? []).length - 3}
            </span>
          {/if}
        </span>
        <span class="r-pricing" role="cell">{tool.pricing ?? "—"}</span>
        <span
          class="r-added tnum {addedRel === 'today' ? 'text-signal-deep' : 'text-muted'}"
          role="cell"
        >
          {addedRel}
        </span>
      </a>
    {/each}
  </div>

  <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
    <span class="font-mono text-[11.5px] uppercase tracking-[0.06em] text-muted tnum">
      <span class="md:hidden">Showing 5 of {totalCount}</span>
      <span class="hidden md:inline">Showing {recentTools.length} of {totalCount}</span>
    </span>
    <a href="#directory" class="font-mono text-[12px] text-fg-2 hover:text-signal-deep transition-colors">
      Explore full index ↓
    </a>
  </div>
</section>

<!-- Interactive Filtered Directory Grid — directly below New this week -->
<section id="directory" class="ng-wrap pt-12 sm:pt-16">
  <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
    <div>
      <span class="eyebrow">Full Directory</span>
      <h2 class="h-section mt-2 text-fg">
        {#if selectedVenue !== "All"}
          {selectedVenue} <em>tools</em>
        {:else if selectedCategory !== "All"}
          {selectedCategory}
        {:else}
          Explore the <em>index</em>
        {/if}
      </h2>
    </div>

    <div class="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        aria-pressed={selectedCategory === "All"}
        on:click={() => selectCategoryFilter("All")}
        class="ng-pill !py-1 !text-[12px]"
      >
        All
      </button>
      {#each CATEGORIES as cat}
        <button
          type="button"
          aria-pressed={selectedCategory === cat}
          on:click={() => selectCategoryFilter(cat)}
          class="ng-pill !py-1 !text-[12px]"
        >
          {cat}
        </button>
      {/each}
    </div>
  </div>

  <!-- Pricing filter pills (synced with ?pricing=...) -->
  <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
    <div class="flex flex-wrap items-center gap-1.5">
      <span class="mr-1 font-mono text-[11px] uppercase tracking-[0.06em] text-muted">Pricing:</span>
      <button
        type="button"
        aria-pressed={selectedPricing === "All"}
        on:click={() => selectPricingFilter("All")}
        class="ng-pill !py-0.5 !px-2.5 !text-[11.5px]"
      >
        Any
      </button>
      {#each PRICING_OPTIONS as price}
        <button
          type="button"
          aria-pressed={selectedPricing === price}
          on:click={() => selectPricingFilter(price)}
          class="ng-pill !py-0.5 !px-2.5 !text-[11.5px]"
        >
          {price}
        </button>
      {/each}
    </div>

    {#if hasActiveFilters}
      <div class="flex flex-wrap items-center gap-3 font-mono text-[12px] text-muted tnum">
        <span>
          Showing {directoryTools.length} matching {directoryTools.length === 1 ? "tool" : "tools"}
          {#if directoryQuery.trim()}for "{directoryQuery.trim()}"{/if}
        </span>
        <button
          type="button"
          on:click={clearAllFilters}
          class="text-signal-deep hover:underline"
        >
          Clear filters
        </button>
      </div>
    {/if}
  </div>

  {#if visibleDirectory.length === 0}
    <div class="mt-6 rounded-xl border border-line bg-card px-6 py-10 text-center">
      <p class="text-[15px] text-fg-2">No tools matched these filters.</p>
      <button type="button" on:click={clearAllFilters} class="ng-btn mt-4">
        Reset filters
      </button>
    </div>
  {:else}
    <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {#each visibleDirectory as tool (tool.slug)}
        <ToolCard {tool} />
      {/each}
    </div>
  {/if}

  {#if directoryTools.length > 12}
    <div class="mt-8 text-center">
      <button
        type="button"
        on:click={() => (showAllDirectory = !showAllDirectory)}
        class="ng-btn"
      >
        {#if showAllDirectory}
          Show fewer tools
        {:else}
          Show all {directoryTools.length} tools
        {/if}
      </button>
    </div>
  {/if}
</section>

<!-- Category Directory Rows -->
<section id="categories" class="ng-wrap pt-12 sm:pt-16">
  <span class="eyebrow">Taxonomy</span>
  <h2 class="h-section mt-2 text-fg">Browse by <em>category</em></h2>

  <div class="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
    {#each categoryStats as cat}
      <a
        href="/category/{cat.slug}"
        class="group flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-bg-sunken/70 sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="font-sans text-[17px] font-semibold tracking-[-0.02em] text-fg group-hover:text-signal-deep transition-colors">
              {cat.name}
            </span>
            {#if cat.newCount > 0}
              <span class="rounded-full bg-signal-wash px-2 py-0.5 font-mono text-[10.5px] font-medium text-signal-deep tnum">
                +{cat.newCount} new
              </span>
            {/if}
          </div>
          <p class="mt-1 line-clamp-1 text-[13.5px] text-muted">
            {cat.description}
          </p>
        </div>

        <div class="flex flex-none items-center gap-4">
          <div class="hidden w-28 overflow-hidden rounded-full bg-bg-sunken sm:block h-1.5">
            <div
              class="h-full rounded-full bg-fg/80 group-hover:bg-signal transition-colors"
              style="width: {Math.max(6, cat.share)}%"
            ></div>
          </div>
          <span class="font-mono text-[13px] font-medium text-fg tnum w-28 text-right">
            {cat.activeCount} active
          </span>
          <span class="font-mono text-muted group-hover:text-signal-deep transition-colors">→</span>
        </div>
      </a>
    {/each}
  </div>
</section>

<!-- Newsletter Signup -->
<section id="newsletter" class="ng-wrap pt-12 sm:pt-16">
  <div class="rounded-2xl border border-line bg-bg-sunken p-6 sm:p-8 lg:p-10">
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      <div class="lg:col-span-7">
        <span class="eyebrow">Newsletter</span>
        <h2 class="mt-2 font-sans text-[24px] sm:text-[28px] font-semibold tracking-[-0.03em] text-fg">
          Prediction market tools, data, and research by email.
        </h2>
        <p class="mt-2 max-w-xl text-[14.5px] leading-relaxed text-fg-2">
          A weekly dispatch of newly listed tools, a monthly report on the prediction market ecosystem, and research articles on venues, data, and tooling across Polymarket, Kalshi, and beyond.
        </p>
      </div>
      <div class="lg:col-span-5">
        <form on:submit|preventDefault={handleNewsletterSubmit} class="flex flex-col gap-3" novalidate>
          <div class="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="email"
              bind:value={newsletterEmail}
              placeholder="you@domain.com"
              autocomplete="email"
              aria-label="Email address for the newsletter"
              class="h-10 min-w-0 flex-1 rounded-full border border-line-strong bg-card px-4 text-[14px] text-fg placeholder:text-muted focus:border-fg focus:outline-none"
            />
            <button type="submit" class="ng-btn ng-btn-primary !h-10 flex-none" disabled={newsletterStatus === "sending"}>
              {newsletterStatus === "sending" ? "Sending…" : "Subscribe"}
            </button>
          </div>
          <div class="sr-only" aria-hidden="true">
            <label>
              Website
              <input type="text" name="website" tabindex="-1" autocomplete="off" bind:value={newsletterWebsite} />
            </label>
          </div>
          <fieldset class="flex flex-wrap gap-x-4 gap-y-2">
            <legend class="sr-only">Newsletter topics</legend>
            <label class="inline-flex cursor-pointer items-center gap-2 text-[13px] text-fg-2">
              <input type="checkbox" bind:checked={newsletterTopics.weekly} class="h-4 w-4 rounded border-line-strong accent-fg" />
              Weekly dispatch
            </label>
            <label class="inline-flex cursor-pointer items-center gap-2 text-[13px] text-fg-2">
              <input type="checkbox" bind:checked={newsletterTopics.monthly} class="h-4 w-4 rounded border-line-strong accent-fg" />
              Monthly report
            </label>
            <label class="inline-flex cursor-pointer items-center gap-2 text-[13px] text-fg-2">
              <input type="checkbox" bind:checked={newsletterTopics.research} class="h-4 w-4 rounded border-line-strong accent-fg" />
              Research articles
            </label>
          </fieldset>
        </form>
        {#if newsletterMessage}
          <p class="mt-2.5 font-mono text-[12px] {newsletterStatus === 'error' ? 'text-no' : 'text-fg-2'}" role="status" aria-live="polite">
            {newsletterMessage}
          </p>
        {/if}
        <p class="mt-2 font-mono text-[11.5px] text-muted">
          We'll email you to confirm. Unsubscribe anytime.
          <a href="/privacy" class="underline hover:text-fg">Privacy</a>
          · Prefer RSS? <a href="/rss.xml" class="underline hover:text-fg">/rss.xml</a>
        </p>
      </div>
    </div>
  </div>
</section>

<!-- Open Source CTA -->
<section class="ng-wrap pt-12 sm:pt-16">
  <div class="ng-card p-6 sm:p-8 lg:p-10">
    <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
      <div class="max-w-2xl">
        <span class="eyebrow">Open Source · MIT Licensed</span>
        <h2 class="h-section mt-2 text-fg">Built in public on <em>GitHub.</em></h2>
        <p class="mt-3 text-[15px] leading-relaxed text-fg-2">
          Built a tool, spotted a missing venue, or noticed a status change? Every listing lives in our open-source repository and is checked by hand before it goes live.
        </p>
      </div>
      <div class="flex flex-wrap gap-2.5">
        <a href="/submit" class="ng-btn ng-btn-primary">
          <GitHubIcon size={15} />
          Submit a tool
        </a>
        <a
          href="https://github.com/tgel0/prediction-tools-directory"
          target="_blank"
          rel="noopener noreferrer"
          class="ng-btn"
        >
          <GitHubIcon size={15} />
          View on GitHub →
        </a>
      </div>
    </div>
  </div>
</section>

<!-- Compare & Research (article cards with the brand-book covers), at the bottom of the page -->
<section id="guides" class="ng-wrap pt-12 sm:pt-16">
  <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <span class="eyebrow">Compare &amp; Research</span>
      <h2 class="h-section mt-2 text-fg">Decide faster. <em>Trade smarter.</em></h2>
    </div>
    <div class="flex flex-col gap-3 sm:items-end">
      <p class="max-w-md text-[14.5px] leading-relaxed text-fg-2 sm:text-right">
        Side-by-side comparisons and explainers, built on the same open dataset — so every claim links back to a source.
      </p>
      <div class="flex flex-wrap gap-2">
        <a href="/compare" class="ng-pill">Compare <span class="font-mono text-[11px] opacity-70 tnum">{compareArticles.length}</span></a>
        <a href="/research" class="ng-pill">Research <span class="font-mono text-[11px] opacity-70 tnum">{researchArticles.length}</span></a>
      </div>
    </div>
  </div>

  <div class="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
    {#each homeArticles as article, i (article.href)}
      <div class={i === 0 ? "lg:col-span-1" : ""}>
        <ArticleCard {article} />
      </div>
    {/each}
  </div>
</section>

<style>
  /* Prototype "New this week" responsive grid ledger — zero horizontal scroll on any viewport */
  .recent-ledger {
    border-top: 1px solid var(--fg);
  }
  .r-tr {
    display: grid;
    grid-template-columns: minmax(0, 2.2fr) minmax(0, 1fr) minmax(0, 1.2fr) 92px 96px;
    gap: 18px;
    align-items: center;
    padding: 13px 6px;
    border-bottom: 1px solid var(--line);
    transition: background-color 0.15s var(--ease);
  }
  .r-tr.r-th {
    font-family: var(--mono);
    font-size: 11px;
    font-weight: 500;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--muted);
    padding: 11px 6px;
  }
  .r-tr:not(.r-th):hover {
    background: var(--card);
  }
  .r-tool {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }
  .r-cat {
    font-size: 13px;
    color: var(--fg-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .r-markets {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    min-width: 0;
  }
  .r-pricing {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--fg-2);
    white-space: nowrap;
  }
  .r-added {
    font-family: var(--mono);
    font-size: 12px;
    text-align: right;
    white-space: nowrap;
  }

  @media (max-width: 900px) {
    .r-tr {
      grid-template-columns: minmax(0, 1fr) 74px 68px;
      gap: 10px;
      padding: 12px 2px;
    }
    .r-tr > :nth-child(2),
    .r-tr > :nth-child(3) {
      display: none;
    }
    .r-tool {
      gap: 10px;
    }
    .r-pricing,
    .r-added {
      font-size: 11.5px;
    }
  }

  @media (max-width: 767px) {
    .r-tr.r-mobile-extra {
      display: none;
    }
  }
</style>
