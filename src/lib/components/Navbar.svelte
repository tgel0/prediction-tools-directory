<script lang="ts">
  import { onMount } from "svelte";
  import SplitMark from "./SplitMark.svelte";
  import GitHubIcon from "./GitHubIcon.svelte";
  import toolsData from "$lib/data/tools.json";

  export let activeRoute = "/";
  export let onOpenSearch: () => void = () => {};

  let theme: "light" | "dark" = "light";

  // Compare holds every comparison and roundup page, including the aggregators roundup.
  $: isCompare = activeRoute === "/compare" || activeRoute.startsWith("/compare/");
  // Directory covers the homepage index and the category pages.
  $: isDirectory = activeRoute === "/" || activeRoute.startsWith("/category");
  $: isResearch = activeRoute === "/research" || activeRoute.startsWith("/research/");

  onMount(() => {
    const current = document.documentElement.dataset.theme;
    theme = current === "dark" ? "dark" : "light";
  });

  function toggleTheme() {
    theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0D0D0C" : "#F3F1EB");
    try {
      localStorage.setItem("ptd-theme", theme);
    } catch {}
  }
</script>

<header class="sticky top-0 z-40 border-b border-line bg-bg/92 backdrop-blur-md">
  <div class="ng-wrap flex h-16 items-center justify-between gap-2 sm:gap-3">
    <!-- Responsive brand wordmark — never truncated -->
    <a href="/" aria-label="predictiontools.directory home" class="brand-link flex flex-none items-center gap-2 sm:gap-2.5 text-fg hover:opacity-90 transition-opacity">
      <SplitMark size={26} />
      <span class="wm-desktop font-sans text-[17px] font-semibold tracking-[-0.035em] whitespace-nowrap">
        predictiontools<span class="font-mono text-[13px] font-normal text-muted">.directory</span>
      </span>
      <span class="wm-mobile font-sans text-[15px] font-semibold tracking-[-0.035em] whitespace-nowrap">
        predictiontools
      </span>
      <span class="wm-narrow font-sans text-[15px] font-semibold tracking-[-0.035em] whitespace-nowrap">
        pt<span class="font-mono text-[12px] font-normal text-muted">.dir</span>
      </span>
    </a>

    <!-- Primary nav (desktop) -->
    <nav aria-label="Primary" class="hidden lg:flex items-center gap-6 text-[14px] font-medium">
      <a
        href="/#directory"
        class="transition-colors {isDirectory ? 'text-fg' : 'text-fg-2 hover:text-fg'}"
      >
        Directory
      </a>
      <!-- Markets: venue ecosystem pages, not built yet. Shown but not clickable, so no thin page ships. -->
      <span class="nav-soon inline-flex items-center gap-1.5 text-muted" aria-disabled="true" title="Venue ecosystem pages, coming soon">
        Markets
        <span class="soon-badge">Soon</span>
        <span class="sr-only">(coming soon)</span>
      </span>
      <a
        href="/research"
        class="transition-colors {isResearch ? 'text-fg' : 'text-fg-2 hover:text-fg'}"
        aria-current={isResearch ? 'page' : undefined}
      >
        Research
      </a>
      <a
        href="/compare"
        class="transition-colors {isCompare ? 'text-fg' : 'text-fg-2 hover:text-fg'}"
        aria-current={isCompare ? 'page' : undefined}
      >
        Compare
      </a>
    </nav>

    <!-- Actions: Search, Theme, Submit (always visible on mobile & desktop) -->
    <div class="flex flex-none items-center gap-1.5 sm:gap-2">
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
        class="ng-btn ng-btn-primary !h-9 !px-2.5 sm:!px-3.5 !text-[13px] !gap-1.5"
      >
        <GitHubIcon size={14} />
        <span class="sm:hidden">Submit</span>
        <span class="hidden sm:inline">Submit a tool</span>
      </a>
    </div>
  </div>
</header>

<!-- Primary nav (mobile and tablet) — intentionally NOT sticky so content gets full viewport -->
<nav aria-label="Mobile" class="border-b border-line bg-bg lg:hidden">
  <div class="mobile-nav ng-wrap">
    <a
      href="/#directory"
      class:active={isDirectory}
    >
      Directory
    </a>
    <span class="soon" aria-disabled="true" title="Venue ecosystem pages, coming soon">
      Markets<span class="soon-badge">Soon</span><span class="sr-only">(coming soon)</span>
    </span>
    <a
      href="/research"
      class:active={isResearch}
      aria-current={isResearch ? 'page' : undefined}
    >
      Research
    </a>
    <a
      href="/compare"
      class:active={isCompare}
      aria-current={isCompare ? 'page' : undefined}
    >
      Compare
    </a>
  </div>
</nav>

<style>
  .wm-desktop {
    display: none;
  }
  .wm-mobile {
    display: inline;
  }
  .wm-narrow {
    display: none;
  }

  @media (min-width: 768px) {
    .wm-desktop {
      display: inline;
    }
    .wm-mobile {
      display: none;
    }
  }

  @media (max-width: 359px) {
    .wm-mobile {
      display: none;
    }
    .wm-narrow {
      display: inline;
    }
  }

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

  .soon-badge {
    font-family: var(--mono);
    font-size: 9.5px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    padding: 3px 5px;
    border-radius: 999px;
    border: 1px solid var(--line-strong);
    color: var(--muted);
    white-space: nowrap;
  }

  .nav-soon {
    cursor: default;
    user-select: none;
  }

  .mobile-nav .soon {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex: none;
    white-space: nowrap;
    color: var(--muted);
    cursor: default;
    user-select: none;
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
    .mobile-nav .soon {
      gap: 3px;
    }
    .soon-badge {
      font-size: 8.5px;
      padding: 2px 4px;
    }
  }
</style>
