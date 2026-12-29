<script lang="ts">
  import { goto } from "$app/navigation";
  import toolsData from "$lib/data/tools.json";
  import categoriesData from "$lib/data/categories.json";
  import ToolCard from "$lib/components/ToolCard.svelte";
  import ToolMark from "$lib/components/ToolMark.svelte";
  import { CATEGORIES, categoryToSlug, getXHandle, type Tool } from "$lib/data/schema";
  import ArticleCard from "$lib/components/ArticleCard.svelte";
  import { articleByHref, articlesIn, type Article } from "$lib/data/articles";

  const compareArticles = articlesIn("compare");
  const learnArticles = articlesIn("learn");
  const homeArticles = [
    "/compare/polymarket-vs-kalshi",
    "/best/prediction-market-aggregators",
    "/best/prediction-market-platforms",
    "/learn/prediction-markets"
  ]
    .map((href) => articleByHref(href))
    .filter((a): a is Article => Boolean(a));

  const allTools = toolsData as unknown as Tool[];
  const categoryDescriptions: Record<string, string> = categoriesData;

  const activeTools = allTools.filter((t) => t.isActive !== false && t.status !== "shut-down");
  const totalCount = allTools.length;
  const activeCount = activeTools.length;

  const latestVerified = allTools
    .map((t) => t.lastVerified ?? t.addedDate ?? "")
    .filter(Boolean)
    .sort()
    .pop() ?? "2026-12-27";

  const latestAdded = allTools
    .map((t) => t.addedDate ?? "")
    .filter(Boolean)
    .sort()
    .pop() ?? "2026-12-27";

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
  const topVenues = [...venueMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  const polyCount = venueMap.get("Polymarket") ?? 0;
  const kalshiCount = venueMap.get("Kalshi") ?? 0;
  const polyShare = polyCount + kalshiCount > 0 ? Math.round((polyCount / (polyCount + kalshiCount)) * 100) : 64;

  // Category breakdown
  const categoryStats = CATEGORIES.map((name) => {
    const items = allTools.filter((t) => t.category === name);
    const newCount = items.filter(isNewThisWeek).length;
    const share = totalCount > 0 ? (items.length / totalCount) * 100 : 0;
    return {
      name,
      slug: categoryToSlug(name),
      count: items.length,
      newCount,
      share,
      description: categoryDescriptions[name] ?? ""
    };
  }).sort((a, b) => b.count - a.count);

  const maxCategoryCount = Math.max(...categoryStats.map((c) => c.count), 1);

  // Hero instant search
  let heroQuery = "";
  let heroFocused = false;
  let heroSelectedIndex = 0;

  $: heroMatches = heroQuery.trim()
    ? allTools
        .filter((t) => {
          const q = heroQuery.trim().toLowerCase();
          const handle = getXHandle(t.xUrl) ?? "";
          return (
            t.name.toLowerCase().includes(q) ||
            t.shortDescription.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q) ||
            (t.supportedMarkets ?? []).some((m) => m.toLowerCase().includes(q)) ||
            (t.tags ?? []).some((tag) => tag.toLowerCase().includes(q)) ||
            handle.toLowerCase().includes(q)
          );
        })
        .slice(0, 7)
    : [];

  $: if (heroSelectedIndex >= heroMatches.length) {
    heroSelectedIndex = Math.max(0, heroMatches.length - 1);
  }

  function handleHeroKeydown(e: KeyboardEvent) {
    if (!heroMatches.length) return;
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

  // Interactive directory filters
  let selectedVenue = "All";
  let selectedCategory = "All";
  let showAllDirectory = false;

  $: filteredDirectory = allTools
    .filter((t) => {
      if (selectedVenue !== "All" && !(t.supportedMarkets ?? []).includes(selectedVenue)) {
        return false;
      }
      if (selectedCategory !== "All" && t.category !== selectedCategory) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const aInactive = a.isActive === false || (a.status && a.status !== "active") ? 1 : 0;
      const bInactive = b.isActive === false || (b.status && b.status !== "active") ? 1 : 0;
      if (aInactive !== bInactive) return aInactive - bInactive;
      return (b.addedDate ?? "").localeCompare(a.addedDate ?? "");
    });

  $: visibleDirectory = showAllDirectory ? filteredDirectory : filteredDirectory.slice(0, 12);

  function selectVenueFilter(venue: string) {
    selectedVenue = venue;
    showAllDirectory = false;
    const el = document.getElementById("directory");
    if (el && venue !== "All") {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // Newsletter form
  let newsletterEmail = "";
  let newsletterStatus: "idle" | "submitted" | "error" = "idle";
  let newsletterMessage = "";
  const NEWSLETTER_ENDPOINT = "";

  async function handleNewsletterSubmit() {
    const email = newsletterEmail.trim();
    if (!email || !email.includes("@")) {
      newsletterStatus = "error";
      newsletterMessage = "Please enter a valid email address.";
      return;
    }
    if (NEWSLETTER_ENDPOINT) {
      try {
        const res = await fetch(NEWSLETTER_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
        if (!res.ok) throw new Error("Signup failed");
        newsletterStatus = "submitted";
        newsletterMessage = "You're on the weekly digest list.";
        newsletterEmail = "";
      } catch {
        newsletterStatus = "error";
        newsletterMessage = "Could not subscribe right now — try RSS or email support@predictiontools.directory.";
      }
    } else {
      newsletterStatus = "submitted";
      newsletterMessage =
        "Weekly email digest launches shortly. Subscribe via RSS (/rss.xml) or email support@predictiontools.directory to join early.";
    }
  }

  // Copyable badge snippet using static /badge.svg
  let badgeTheme: "light" | "dark" = "light";
  let badgeCopied = false;
  $: badgeUrl =
    badgeTheme === "dark"
      ? "https://predictiontools.directory/badge-dark.svg"
      : "https://predictiontools.directory/badge.svg";
  $: badgeSnippet = `<a href="https://predictiontools.directory" target="_blank" rel="noopener"><img src="${badgeUrl}" alt="Listed on predictiontools.directory" width="248" height="44" /></a>`;

  async function copyBadge() {
    try {
      await navigator.clipboard.writeText(badgeSnippet);
      badgeCopied = true;
      setTimeout(() => (badgeCopied = false), 2200);
    } catch {}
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
  <meta property="og:image" content="https://predictiontools.directory/og-image.png" />
  <meta property="og:site_name" content="predictiontools.directory" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@predictiontools" />
  <meta name="twitter:title" content={pageTitle} />
  <meta name="twitter:description" content={pageDescription} />
  <meta name="twitter:image" content="https://predictiontools.directory/og-image.png" />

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
  <div class="ng-wrap py-12 sm:py-16 lg:py-20">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span class="eyebrow">Independent Index</span>
      <span class="font-mono text-[11.5px] text-muted tnum">
        {totalCount} tools ({activeCount} active) · Last verified {latestVerified}
      </span>
      {#if newThisWeekCount > 0}
        <a
          href="#recent"
          class="inline-flex items-center gap-1 rounded-full bg-signal-wash px-2.5 py-0.5 font-mono text-[11px] font-medium text-signal-deep tnum"
        >
          +{newThisWeekCount} new this week
        </a>
      {/if}
    </div>

    <div class="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
      <div class="lg:col-span-8">
        <h1 class="h-display text-fg">
          Every tool for trading <em>the future.</em>
        </h1>
        <p class="mt-5 max-w-2xl text-[16px] sm:text-[18px] leading-relaxed text-fg-2">
          An open-source directory of prediction market tools — trading terminals, analytics dashboards, AI bots,
          <a href="/best/prediction-market-aggregators" class="underline decoration-line-strong underline-offset-4 hover:text-signal-deep hover:decoration-signal-deep">
            prediction market aggregators
          </a>, and APIs for Polymarket, Kalshi, and beyond, checked by hand.
        </p>
      </div>

      <div class="lg:col-span-4">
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
              {/if}
            </div>
          {/if}
        </div>
      </div>
    </div>

    <!-- Venue filter pills with live counts -->
    <div class="mt-8 flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-pressed={selectedVenue === "All"}
        on:click={() => selectVenueFilter("All")}
        class="ng-pill tnum"
      >
        All venues <span class="font-mono text-[11.5px] opacity-70">{totalCount}</span>
      </button>
      {#each topVenues as venue}
        <button
          type="button"
          aria-pressed={selectedVenue === venue.name}
          on:click={() => selectVenueFilter(venue.name)}
          class="ng-pill tnum"
        >
          {venue.name} <span class="font-mono text-[11.5px] opacity-70">{venue.count}</span>
        </button>
      {/each}
    </div>
  </div>
</section>

<!-- Sponsor Slot (open placeholder) -->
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

<!-- New this week / Recently Added & Verified (Tabular Ledger with ToolMark) -->
<section id="recent" class="ng-wrap pt-12 sm:pt-16">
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

  <div class="mt-6 overflow-x-auto rounded-xl border border-line bg-card shadow-sm">
    <table class="w-full min-w-[640px] border-collapse text-left">
      <thead>
        <tr class="border-b border-line bg-bg-sunken font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
          <th class="px-4 py-3 font-medium">Tool</th>
          <th class="px-4 py-3 font-medium">Category</th>
          <th class="px-4 py-3 font-medium">Works with</th>
          <th class="px-4 py-3 font-medium">Pricing</th>
          <th class="px-4 py-3 text-right font-medium">Added</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-line text-[14px]">
        {#each recentTools as tool (tool.slug)}
          {@const handle = getXHandle(tool.xUrl)}
          <tr class="group transition-colors hover:bg-bg-sunken/70">
            <td class="px-4 py-3">
              <div class="flex items-center gap-3">
                <ToolMark name={tool.name} category={tool.category} size="sm" />
                <div class="min-w-0">
                  <div>
                    <a href="/tool/{tool.slug}" class="font-medium text-fg group-hover:text-signal-deep transition-colors">
                      {tool.name}
                    </a>
                    {#if handle}
                      <span class="ml-2 font-mono text-[12px] text-muted">@{handle}</span>
                    {/if}
                  </div>
                  <p class="mt-0.5 line-clamp-1 max-w-md text-[12.5px] text-muted">
                    {tool.shortDescription}
                  </p>
                </div>
              </div>
            </td>
            <td class="px-4 py-3 font-mono text-[12px] text-fg-2 whitespace-nowrap">
              <a href="/category/{categoryToSlug(tool.category)}" class="hover:text-fg">
                {tool.category}
              </a>
            </td>
            <td class="px-4 py-3">
              <div class="flex flex-wrap gap-1">
                {#each (tool.supportedMarkets ?? []).slice(0, 3) as market}
                  <span class="rounded bg-bg-sunken px-1.5 py-0.5 font-mono text-[11px] text-fg-2">
                    {market}
                  </span>
                {/each}
              </div>
            </td>
            <td class="px-4 py-3 font-mono text-[12px] text-muted whitespace-nowrap">
              {tool.pricing ?? "—"}
            </td>
            <td class="px-4 py-3 text-right font-mono text-[12px] text-muted tnum whitespace-nowrap">
              {tool.addedDate ?? "—"}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>

<!-- Index Composition -->
<section class="ng-wrap pt-12 sm:pt-16">
  <div class="ng-card p-6 sm:p-8">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <span class="eyebrow">Index Composition</span>
        <h2 class="mt-2 font-sans text-[22px] font-semibold tracking-[-0.025em] text-fg">
          Tools by category
        </h2>
      </div>
      <span class="font-mono text-[12px] text-muted tnum">
        {totalCount} listings · {activeCount} active
      </span>
    </div>

    <div class="mt-6 grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
      {#each categoryStats as cat}
        <a href="/category/{cat.slug}" class="group block">
          <div class="flex items-center justify-between gap-3 text-[13.5px]">
            <span class="min-w-0 truncate font-medium text-fg group-hover:text-signal-deep transition-colors">
              {cat.name}
            </span>
            <span class="flex flex-none items-center gap-2 font-mono text-[12px] text-muted tnum">
              <span class="text-fg">{cat.count}</span>
              <span class="w-12 text-right">{cat.share.toFixed(1)}%</span>
            </span>
          </div>
          <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-bg-sunken">
            <div
              class="h-full rounded-full bg-fg transition-all duration-300 group-hover:bg-signal"
              style="width: {Math.max(4, (cat.count / maxCategoryCount) * 100)}%"
            ></div>
          </div>
        </a>
      {/each}
    </div>
  </div>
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
          <span class="font-mono text-[13px] font-medium text-fg tnum w-20 text-right">
            {cat.count} tools
          </span>
          <span class="font-mono text-muted group-hover:text-signal-deep transition-colors">→</span>
        </div>
      </a>
    {/each}
  </div>
</section>

<!-- Interactive Filtered Directory Grid -->
<section id="directory" class="ng-wrap pt-12 sm:pt-16">
  <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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
        on:click={() => { selectedCategory = "All"; showAllDirectory = false; }}
        class="ng-pill !py-1 !text-[12px]"
      >
        All
      </button>
      {#each CATEGORIES as cat}
        <button
          type="button"
          aria-pressed={selectedCategory === cat}
          on:click={() => { selectedCategory = cat; showAllDirectory = false; }}
          class="ng-pill !py-1 !text-[12px]"
        >
          {cat}
        </button>
      {/each}
    </div>
  </div>

  {#if selectedVenue !== "All" || selectedCategory !== "All"}
    <div class="mt-4 flex items-center gap-3 font-mono text-[12px] text-muted tnum">
      <span>Showing {filteredDirectory.length} matching {filteredDirectory.length === 1 ? "tool" : "tools"}</span>
      <button
        type="button"
        on:click={() => { selectedVenue = "All"; selectedCategory = "All"; showAllDirectory = false; }}
        class="text-signal-deep hover:underline"
      >
        Clear filters
      </button>
    </div>
  {/if}

  <div class="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
    {#each visibleDirectory as tool (tool.slug)}
      <ToolCard {tool} />
    {/each}
  </div>

  {#if filteredDirectory.length > 12}
    <div class="mt-8 text-center">
      <button
        type="button"
        on:click={() => (showAllDirectory = !showAllDirectory)}
        class="ng-btn"
      >
        {#if showAllDirectory}
          Show fewer tools
        {:else}
          Show all {filteredDirectory.length} tools
        {/if}
      </button>
    </div>
  {/if}
</section>

<!-- Newsletter Signup (sponsor-friendly copy) -->
<section class="ng-wrap pt-12 sm:pt-16">
  <div class="rounded-2xl border border-line bg-bg-sunken p-6 sm:p-8 lg:p-10">
    <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
      <div class="lg:col-span-7">
        <span class="eyebrow">Weekly Dispatch</span>
        <h2 class="mt-2 font-sans text-[24px] sm:text-[28px] font-semibold tracking-[-0.03em] text-fg">
          New prediction market tools, once a week.
        </h2>
        <p class="mt-2 max-w-xl text-[14.5px] leading-relaxed text-fg-2">
          A short Friday roundup of newly verified terminals, bots, data tools, and ecosystem highlights from across Polymarket, Kalshi, and beyond.
        </p>
      </div>
      <div class="lg:col-span-5">
        <form on:submit|preventDefault={handleNewsletterSubmit} class="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="email"
            bind:value={newsletterEmail}
            placeholder="you@domain.com"
            aria-label="Email address for weekly digest"
            class="h-10 min-w-0 flex-1 rounded-full border border-line-strong bg-card px-4 text-[14px] text-fg placeholder:text-muted focus:border-fg focus:outline-none"
          />
          <button type="submit" class="ng-btn ng-btn-primary !h-10 flex-none">
            Subscribe
          </button>
        </form>
        {#if newsletterMessage}
          <p class="mt-2.5 font-mono text-[12px] {newsletterStatus === 'error' ? 'text-no' : 'text-fg-2'}">
            {newsletterMessage}
          </p>
        {:else}
          <p class="mt-2 font-mono text-[11.5px] text-muted">
            Prefer RSS? Subscribe directly at <a href="/rss.xml" class="underline hover:text-fg">/rss.xml</a>.
          </p>
        {/if}
      </div>
    </div>
  </div>
</section>

<!-- Open-source Submit Section + PR Diff + Static Listed-on Badge -->
<section id="submit" class="ng-wrap pt-12 sm:pt-16">
  <div class="grid grid-cols-1 gap-8 lg:grid-cols-12">
    <div class="lg:col-span-5">
      <span class="eyebrow">Open Source · MIT</span>
      <h2 class="h-section mt-2 text-fg">
        Built in public on <em>GitHub</em>
      </h2>
      <p class="mt-3 text-[15px] leading-relaxed text-fg-2">
        Every listing lives in one JSON file. Add your tool or update a record via pull request — or open a quick issue if you prefer not to touch code.
      </p>

      <ol class="mt-6 space-y-3 font-mono text-[13px] text-fg-2">
        <li class="flex items-start gap-3">
          <span class="flex h-6 w-6 flex-none items-center justify-center rounded-full border border-line-strong bg-card text-[11px] font-semibold text-fg">1</span>
          <span>Fork the repo and append your entry to <code class="text-fg">tools.json</code>.</span>
        </li>
        <li class="flex items-start gap-3">
          <span class="flex h-6 w-6 flex-none items-center justify-center rounded-full border border-line-strong bg-card text-[11px] font-semibold text-fg">2</span>
          <span>Run <code class="text-fg">npm run validate:data</code> to check schema &amp; links.</span>
        </li>
        <li class="flex items-start gap-3">
          <span class="flex h-6 w-6 flex-none items-center justify-center rounded-full border border-line-strong bg-card text-[11px] font-semibold text-fg">3</span>
          <span>Open a PR — we verify by hand and ship to production.</span>
        </li>
      </ol>

      <div class="mt-7 flex flex-wrap gap-3">
        <a href="/submit" class="ng-btn ng-btn-primary">Submit a tool</a>
        <a
          href="https://github.com/tgel0/prediction-tools-directory"
          target="_blank"
          rel="noopener noreferrer"
          class="ng-btn"
        >
          View on GitHub →
        </a>
      </div>
    </div>

    <div class="space-y-4 lg:col-span-7">
      <div class="overflow-hidden rounded-xl border border-line bg-card shadow-sm">
        <div class="flex items-center justify-between gap-3 border-b border-line bg-bg-sunken px-4 py-2.5 font-mono text-[12px] text-muted">
          <span class="truncate whitespace-nowrap text-fg">src/lib/data/tools.json</span>
          <span class="flex-none text-yes tnum">+9 lines</span>
        </div>
        <pre class="overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-fg-2"><code><span class="text-yes">+ &#123;</span>
<span class="text-yes">+   "id": "your-tool",</span>
<span class="text-yes">+   "name": "Your Tool",</span>
<span class="text-yes">+   "slug": "your-tool",</span>
<span class="text-yes">+   "category": "Data &amp; Analytics",</span>
<span class="text-yes">+   "url": "https://yourtool.xyz",</span>
<span class="text-yes">+   "xUrl": "https://x.com/yourtool",</span>
<span class="text-yes">+   "supportedMarkets": ["Polymarket", "Kalshi"],</span>
<span class="text-yes">+   "pricing": "Free"</span>
<span class="text-yes">+ &#125;</span></code></pre>
      </div>

      <!-- Listed-on badge preview using static /badge.svg & /badge-dark.svg -->
      <div class="rounded-xl border border-line bg-card p-5">
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div class="flex items-center gap-3">
              <span class="font-mono text-[11px] uppercase tracking-wider text-muted">Maker Badge</span>
              <div class="inline-flex rounded-full border border-line bg-bg-sunken p-0.5 font-mono text-[10.5px]">
                <button
                  type="button"
                  on:click={() => (badgeTheme = "light")}
                  class="rounded-full px-2 py-0.5 transition-colors {badgeTheme === 'light' ? 'bg-card text-fg shadow-sm' : 'text-muted hover:text-fg'}"
                >
                  Light
                </button>
                <button
                  type="button"
                  on:click={() => (badgeTheme = "dark")}
                  class="rounded-full px-2 py-0.5 transition-colors {badgeTheme === 'dark' ? 'bg-card text-fg shadow-sm' : 'text-muted hover:text-fg'}"
                >
                  Dark
                </button>
              </div>
            </div>
            <div class="mt-3">
              <img
                src={badgeTheme === "dark" ? "/badge-dark.svg" : "/badge.svg"}
                alt="Listed on predictiontools.directory"
                width="248"
                height="44"
                class="block"
              />
            </div>
          </div>

          <button type="button" on:click={copyBadge} class="ng-btn !h-9 !px-4 !text-[12.5px] flex-none">
            {badgeCopied ? "Copied HTML ✓" : "Copy badge HTML"}
          </button>
        </div>
        <p class="mt-3 font-mono text-[11px] text-muted">
          Hosted assets: <code class="text-fg-2">/badge.svg</code> &amp; <code class="text-fg-2">/badge-dark.svg</code>
        </p>
      </div>
    </div>
  </div>
</section>


<!-- Compare & Learn (article cards with the brand-book covers), at the bottom of the page -->
<section id="guides" class="ng-wrap pt-12 sm:pt-16">
  <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <span class="eyebrow">Compare &amp; Learn</span>
      <h2 class="h-section mt-2 text-fg">Decide faster. <em>Trade smarter.</em></h2>
    </div>
    <div class="flex flex-col gap-3 sm:items-end">
      <p class="max-w-md text-[14.5px] leading-relaxed text-fg-2 sm:text-right">
        Side-by-side comparisons and explainers, built on the same open dataset — so every claim links back to a source.
      </p>
      <div class="flex flex-wrap gap-2">
        <a href="/compare" class="ng-pill">Compare <span class="font-mono text-[11px] opacity-70 tnum">{compareArticles.length}</span></a>
        <a href="/learn" class="ng-pill">Learn <span class="font-mono text-[11px] opacity-70 tnum">{learnArticles.length}</span></a>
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
