<script lang="ts">
  import "../app.css";
  import TopRibbon from "$lib/components/TopRibbon.svelte";
  import Navbar from "$lib/components/Navbar.svelte";
  import SearchModal from "$lib/components/SearchModal.svelte";
  import { page } from "$app/stores";
  import { CATEGORIES, categoryToSlug } from "$lib/data/schema";
  import { articlesIn } from "$lib/data/articles";

  // The footer lists the main comparisons only; the rest are one click away on /compare.
  const FOOTER_COMPARE = [
    "/compare/polymarket-vs-kalshi",
    "/compare/prediction-market-aggregators",
    "/compare/prediction-market-platforms",
    "/compare/polymarket-tools",
    "/compare/kalshi-tools"
  ];
  const allCompare = articlesIn("compare");
  const compareLinks = FOOTER_COMPARE.map((href) => allCompare.find((a) => a.href === href))
    .filter((a): a is (typeof allCompare)[number] => Boolean(a))
    .map((a) => ({ href: a.href, label: a.footerLabel ?? a.title }));
  const researchLinks = articlesIn("research").map((a) => ({ href: a.href, label: a.footerLabel ?? a.title }));

  let searchOpen = false;
  $: isLegacySurface =
    $page.url.pathname.startsWith("/compare/") ||
    $page.url.pathname.startsWith("/research/");
</script>

<div class="min-h-screen flex flex-col bg-bg text-fg selection:bg-signal-wash selection:text-fg">
  <TopRibbon />
  <Navbar activeRoute={$page.url.pathname} onOpenSearch={() => (searchOpen = true)} />
  <SearchModal bind:open={searchOpen} />

  <main class="flex-grow w-full {isLegacySurface ? 'legacy-surface ng-wrap py-8' : ''}">
    <slot />
  </main>

  <footer class="ng-footer">
    <div class="ng-wrap">
      <div class="foot-grid">
        <div class="foot-about">
          <p>
            The open-source index of tools for prediction markets. Neutral, and not affiliated
            with any venue.
          </p>
          <p class="foot-trust">Tools belong to their makers.</p>
        </div>

        <nav aria-labelledby="foot-directory">
          <h2 id="foot-directory">Directory</h2>
          {#each CATEGORIES as cat}
            <a href="/category/{categoryToSlug(cat)}">{cat}</a>
          {/each}
          <span class="foot-soon" aria-disabled="true">Markets <span class="foot-soon-badge">Soon</span></span>
        </nav>

        <nav aria-labelledby="foot-compare">
          <h2 id="foot-compare">Compare</h2>
          {#each compareLinks as link}
            <a href={link.href}>{link.label}</a>
          {/each}
          <a href="/compare" class="foot-all">All comparisons →</a>
        </nav>

        <nav aria-labelledby="foot-research">
          <h2 id="foot-research">Research</h2>
          {#each researchLinks as link}
            <a href={link.href}>{link.label}</a>
          {/each}
          <a href="/research" class="foot-all">All research →</a>
          <a href="/llms.txt">llms.txt</a>
        </nav>

        <nav aria-labelledby="foot-project">
          <h2 id="foot-project">Project</h2>
          <a href="https://github.com/tgel0/prediction-tools-directory" target="_blank" rel="noopener noreferrer">GitHub (MIT)</a>
          <a href="/submit">Submit a tool</a>
          <a href="https://x.com/predictiontools" target="_blank" rel="noopener noreferrer">Follow on X</a>
          <a href="/rss.xml">RSS feed</a>
          <a href="/brand">Brand kit</a>
          <a href="mailto:support@predictiontools.directory?subject=Sponsor%20predictiontools.directory">Sponsor</a>
          <a href="mailto:support@predictiontools.directory?subject=Change%20or%20removal%20request">Request a change or removal</a>
        </nav>
      </div>

      <div class="giant" aria-hidden="true">predictiontools<span class="tld">.directory</span></div>

      <div class="legal">
        <span>&copy; {Math.max(2027, new Date().getFullYear())} predictiontools.directory · MIT licensed data</span>
        <span class="legal-links">
          <a href="mailto:support@predictiontools.directory">support@predictiontools.directory</a>
          <span aria-hidden="true">·</span>
          <a href="/privacy">Privacy</a>
          <span aria-hidden="true">·</span>
          <a href="/terms">Terms</a>
          <span aria-hidden="true">·</span>
          <a href="/sitemap.xml">Sitemap</a>
          <span aria-hidden="true">·</span>
          <span>Not financial advice</span>
        </span>
      </div>
    </div>
  </footer>
</div>
