<script lang="ts">
  import { onMount } from "svelte";
  import { afterNavigate } from "$app/navigation";
  import SplitMark from "./SplitMark.svelte";
  import toolsData from "$lib/data/tools.json";

  export let activeRoute = "/";
  export let onOpenSearch: () => void = () => {};

  let theme: "light" | "dark" = "light";

  // Compare holds every comparison and roundup page, except the aggregators
  // roundup, which has its own nav link.
  $: isCompare =
    (activeRoute === "/compare" || activeRoute.startsWith("/compare/")) &&
    activeRoute !== "/compare/prediction-market-aggregators";

  onMount(() => {
    const current = document.documentElement.dataset.theme;
    theme = current === "dark" ? "dark" : "light";
  });

  function toggleTheme() {
    theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("ptd-theme", theme);
    } catch {}
  }
  // SvelteKit restores the pre-scroll position after cross-page anchor navigation.
  // Realign those anchors below the taller mobile header.
  afterNavigate(({ from, to, type }) => {
    if (!to?.url.hash || !from || from.url.pathname === to.url.pathname || type === "popstate") return;
    if (!window.matchMedia("(max-width: 1023.98px)").matches) return;
    const hash = to.url.hash;
    setTimeout(() => {
      if (location.hash !== hash) return;
      let id: string;
      try {
        id = decodeURIComponent(hash.slice(1));
      } catch {
        return;
      }
      document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
    }, 50);
  });
</script>

<header class="sticky top-0 z-40 border-b border-line bg-bg/92 backdrop-blur-md">
  <div class="ng-wrap flex h-16 items-center justify-between gap-3">
    <!-- Brand -->
    <a href="/" class="flex min-w-0 items-center gap-2.5 text-fg hover:opacity-90 transition-opacity">
      <SplitMark size={28} />
      <span class="truncate font-sans text-[15px] sm:text-[17px] font-semibold tracking-[-0.035em]">
        predictiontools<span class="font-mono text-[12px] sm:text-[13px] font-normal text-muted">.directory</span>
      </span>
    </a>

    <!-- Primary nav (desktop) -->
    <nav aria-label="Primary" class="hidden lg:flex items-center gap-6 text-[14px] font-medium">
      <a
        href="/#categories"
        class="transition-colors {activeRoute.startsWith('/category') ? 'text-fg' : 'text-fg-2 hover:text-fg'}"
      >
        Categories
      </a>
      <a
        href="/compare/prediction-market-aggregators"
        class="transition-colors {activeRoute === '/compare/prediction-market-aggregators' ? 'text-signal-deep' : 'text-fg-2 hover:text-fg'}"
      >
        prediction market aggregators
      </a>
      <a
        href="/compare"
        class="transition-colors {isCompare ? 'text-fg' : 'text-fg-2 hover:text-fg'}"
        aria-current={isCompare ? 'page' : undefined}
      >
        Compare
      </a>
      <a
        href="/learn"
        class="transition-colors {activeRoute.startsWith('/learn') ? 'text-fg' : 'text-fg-2 hover:text-fg'}"
        aria-current={activeRoute.startsWith('/learn') ? 'page' : undefined}
      >
        Learn
      </a>
    </nav>

    <!-- Actions: Search, Theme, Submit (always visible on mobile & desktop) -->
    <div class="flex flex-none items-center gap-2">
      <button
        type="button"
        on:click={onOpenSearch}
        aria-label="Search tools (Command K)"
        class="inline-flex h-9 items-center gap-2 rounded-full border border-line-strong bg-card px-2.5 sm:px-3.5 text-sm text-muted transition-colors hover:border-fg hover:text-fg"
      >
        <svg class="h-4 w-4 flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <span class="hidden sm:inline text-[13px]">Search {toolsData.length} tools</span>
        <kbd class="hidden md:inline-block rounded border border-line bg-bg-sunken px-1.5 py-0.5 font-mono text-[10px] text-muted">
          ⌘K
        </kbd>
      </button>

      <button
        type="button"
        on:click={toggleTheme}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        class="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-strong bg-card text-fg-2 transition-colors hover:border-fg hover:text-fg"
      >
        {#if theme === "dark"}
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </svg>
        {:else}
          <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        {/if}
      </button>

      <a
        href="/submit"
        class="ng-btn ng-btn-primary !h-9 !px-3 sm:!px-4 !text-[13px]"
      >
        <span class="sm:hidden">Submit</span>
        <span class="hidden sm:inline">Submit a tool</span>
      </a>
    </div>
  </div>
  <!-- Primary nav (mobile and tablet) -->
  <nav aria-label="Mobile" class="border-t border-line lg:hidden">
    <div class="mobile-nav ng-wrap">
      <a
        href="/#categories"
        class:active={activeRoute.startsWith('/category')}
        aria-current={activeRoute.startsWith('/category') ? 'page' : undefined}
      >
        Categories
      </a>
      <a
        href="/compare/prediction-market-aggregators"
        aria-label="prediction market aggregators"
        class:active={activeRoute === '/compare/prediction-market-aggregators'}
        aria-current={activeRoute === '/compare/prediction-market-aggregators' ? 'page' : undefined}
      >
        Aggregators
      </a>
      <a
        href="/compare"
        class:active={isCompare}
        aria-current={isCompare ? 'page' : undefined}
      >
        Compare
      </a>
      <a
        href="/learn"
        class:active={activeRoute.startsWith('/learn')}
        aria-current={activeRoute.startsWith('/learn') ? 'page' : undefined}
      >
        Learn
      </a>
    </div>
  </nav>
</header>

<style>
  .mobile-nav {
    display: flex;
    align-items: stretch;
    justify-content: space-between;
    gap: 12px;
    height: 40px;
    font-family: var(--sans);
    font-size: 13px;
    font-weight: 500;
    letter-spacing: -0.01em;
  }

  .mobile-nav a {
    position: relative;
    display: inline-flex;
    align-items: center;
    flex: none;
    white-space: nowrap;
    color: var(--fg-2);
    transition: color 0.15s var(--ease);
  }

  .mobile-nav a:hover,
  .mobile-nav a.active {
    color: var(--fg);
  }

  .mobile-nav a.active {
    box-shadow: inset 0 -2px 0 var(--signal);
  }

  .mobile-nav a:focus-visible {
    outline: 2px solid var(--signal);
    outline-offset: 1px;
    border-radius: 2px;
  }

  @media (min-width: 640px) {
    .mobile-nav {
      justify-content: flex-start;
      gap: 28px;
      font-size: 14px;
    }
  }

  @media (max-width: 359px) {
    .mobile-nav {
      gap: 6px;
      font-size: 12px;
      letter-spacing: -0.02em;
    }
  }
</style>
