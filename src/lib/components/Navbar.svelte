<script lang="ts">
  import { onMount } from "svelte";
  import SplitMark from "./SplitMark.svelte";
  import toolsData from "$lib/data/tools.json";

  export let activeRoute = "/";
  export let onOpenSearch: () => void = () => {};

  let theme: "light" | "dark" = "light";

  // Compare holds the /compare pages and the /best/* roundups.
  $: isCompare =
    activeRoute === "/compare" ||
    activeRoute.startsWith("/compare/") ||
    (activeRoute.startsWith("/best/") && activeRoute !== "/best/prediction-market-aggregators");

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
        href="/best/prediction-market-aggregators"
        class="transition-colors {activeRoute === '/best/prediction-market-aggregators' ? 'text-signal-deep' : 'text-fg-2 hover:text-fg'}"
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
</header>
