<script lang="ts">
  import "../app.css";
  import TopRibbon from "$lib/components/TopRibbon.svelte";
  import Navbar from "$lib/components/Navbar.svelte";
  import SearchModal from "$lib/components/SearchModal.svelte";
  import SplitMark from "$lib/components/SplitMark.svelte";
  import { page } from "$app/stores";
  import { CATEGORIES, categoryToSlug } from "$lib/data/schema";

  let searchOpen = false;
  $: isLegacySurface =
    $page.url.pathname.startsWith("/compare") ||
    $page.url.pathname.startsWith("/learn") ||
    $page.url.pathname === "/best/prediction-market-platforms" ||
    $page.url.pathname === "/best/custom-index-creation-tools";
</script>

<div class="min-h-screen flex flex-col bg-bg text-fg selection:bg-signal-wash selection:text-fg">
  <TopRibbon />
  <Navbar activeRoute={$page.url.pathname} onOpenSearch={() => (searchOpen = true)} />
  <SearchModal bind:open={searchOpen} />

  <main class="flex-grow w-full {isLegacySurface ? 'legacy-surface ng-wrap py-8' : ''}">
    <slot />
  </main>

  <footer class="mt-20 border-t border-line bg-bg-sunken">
    <div class="ng-wrap py-12">
      <div class="grid grid-cols-1 gap-10 md:grid-cols-12">
        <div class="md:col-span-5">
          <a href="/" class="inline-flex items-center gap-2.5 text-fg">
            <SplitMark size={26} />
            <span class="font-sans text-[16px] font-semibold tracking-[-0.035em]">
              predictiontools<span class="font-mono text-[12px] font-normal text-muted">.directory</span>
            </span>
          </a>
          <p class="mt-3 max-w-sm text-[14px] leading-relaxed text-fg-2">
            An open-source, hand-verified index of tools for trading, analyzing, and building on prediction markets.
          </p>
          <p class="mt-3 text-[12.5px] leading-relaxed text-muted">
            Tools belong to their makers. Independent, not affiliated with any prediction market.
          </p>
        </div>

        <div class="md:col-span-3">
          <h2 class="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
            Categories
          </h2>
          <ul class="mt-3 space-y-2 text-[13.5px]">
            {#each CATEGORIES as cat}
              <li>
                <a href="/category/{categoryToSlug(cat)}" class="text-fg-2 hover:text-fg transition-colors">
                  {cat}
                </a>
              </li>
            {/each}
          </ul>
        </div>

        <div class="md:col-span-2">
          <h2 class="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
            Collections
          </h2>
          <ul class="mt-3 space-y-2 text-[13.5px]">
            <li>
              <a href="/best/prediction-market-aggregators" class="text-fg-2 hover:text-fg transition-colors">
                prediction market aggregators
              </a>
            </li>
            <li>
              <a href="/best/polymarket-tools" class="text-fg-2 hover:text-fg transition-colors">
                Polymarket tools
              </a>
            </li>
            <li>
              <a href="/best/kalshi-tools" class="text-fg-2 hover:text-fg transition-colors">
                Kalshi tools
              </a>
            </li>
            <li>
              <a href="/best/prediction-market-platforms" class="text-fg-2 hover:text-fg transition-colors">
                Best platforms
              </a>
            </li>
            <li>
              <a href="/learn/prediction-markets" class="text-fg-2 hover:text-fg transition-colors">
                Learn
              </a>
            </li>
          </ul>
        </div>

        <div class="md:col-span-2">
          <h2 class="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-muted">
            Directory
          </h2>
          <ul class="mt-3 space-y-2 text-[13.5px]">
            <li>
              <a href="/submit" class="text-fg-2 hover:text-fg transition-colors">Submit a tool</a>
            </li>
            <li>
              <a
                href="mailto:support@predictiontools.directory?subject=Change%20or%20removal%20request"
                class="text-fg-2 hover:text-fg transition-colors"
              >
                Request a change or removal
              </a>
            </li>
            <li>
              <a
                href="https://github.com/tgel0/prediction-tools-directory"
                target="_blank"
                rel="noopener noreferrer"
                class="text-fg-2 hover:text-fg transition-colors"
              >
                GitHub (MIT)
              </a>
            </li>
            <li>
              <a href="/rss.xml" class="text-fg-2 hover:text-fg transition-colors">RSS feed</a>
            </li>
            <li>
              <a href="/llms.txt" class="text-fg-2 hover:text-fg transition-colors">llms.txt</a>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-10 flex flex-col gap-3 border-t border-line pt-6 font-mono text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {new Date().getFullYear()} predictiontools.directory</p>
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href="mailto:support@predictiontools.directory" class="hover:text-fg transition-colors">
            support@predictiontools.directory
          </a>
          <a href="/privacy" class="hover:text-fg transition-colors">Privacy</a>
          <a href="/terms" class="hover:text-fg transition-colors">Terms</a>
          <a href="/sitemap.xml" class="hover:text-fg transition-colors">Sitemap</a>
        </div>
      </div>
    </div>
  </footer>
</div>
