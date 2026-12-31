<script lang="ts">
  import { SOCIAL_IMAGE } from '$lib/social';
  import ArticleHero from '$lib/components/ArticleHero.svelte';
  import ArticleGuideNav from '$lib/components/ArticleGuideNav.svelte';
  import BackToTop from '$lib/components/BackToTop.svelte';
  import tools from '$lib/data/tools.json';
  import { isToolActive, type Tool } from '$lib/data/schema';
  import { BEST_OF_EDITION, BEST_OF_NEXT_EDITION } from '$lib/data/best-of';

  // This page is a monthly edition. Bump BEST_OF_EDITION (src/lib/data/best-of.ts) and
  // LAST_UPDATED together, re-check every source below, and update BEST_OF_NEXT_EDITION.
  // Every link label reads the same constants, so no other page can drift behind this one.
  const EDITION = BEST_OF_EDITION;
  const LAST_UPDATED = '2026-12-11';
  const NEXT_EDITION = BEST_OF_NEXT_EDITION;

  type Source = {
    id: string;
    short: string;
    label: string;
    url: string;
    date: string;
    note?: string;
  };

  // Every figure below traces to one of these. The date is when we read it; where the
  // source publishes its own effective date, that is noted separately.
  const sources: Source[] = [
    {
      id: 'kalshi-fees',
      short: 'Kalshi fee schedule',
      label: 'Kalshi — Fee schedule (live page)',
      url: 'https://kalshi.com/fee-schedule',
      date: '2026-12-11',
      note: 'Standard taker multiplier 1, fee range $0.07–$1.75 per 100 contracts. Page listed "no upcoming fee changes scheduled" when read. Its non-standard table lists 160 series with maker fees or a different multiplier.'
    },
    {
      id: 'kalshi-fee-pdf',
      short: 'Kalshi fee PDF',
      label: 'Kalshi — Fee Schedule (PDF)',
      url: 'https://kalshi.com/docs/kalshi-fee-schedule.pdf',
      date: '2026-12-11',
      note: 'Document states "Last updated and effective: July 7, 2026".'
    },
    {
      id: 'kalshi-api',
      short: 'Kalshi API docs',
      label: 'Kalshi — API documentation (REST, WebSocket, FIX)',
      url: 'https://docs.kalshi.com/',
      date: '2026-12-11'
    },
    {
      id: 'kalshi-intl',
      short: 'Kalshi international',
      label: 'Kalshi Help Center — Can I trade on Kalshi from outside the United States?',
      url: 'https://help.kalshi.com/en/articles/14026044-can-i-trade-on-kalshi-from-outside-the-united-states',
      date: '2026-12-11'
    },
    {
      id: 'kalshi-member-agreement',
      short: 'Kalshi Member Agreement',
      label: 'Kalshi — Member Agreement (restricted jurisdictions)',
      url: 'https://kalshi.com/docs/kalshi-member-agreement.pdf',
      date: '2026-12-11',
      note: 'Version dated 2026-10-01. The restricted list is Section VI and runs to 58 jurisdictions in this version — Germany is not among them — so the list has to be counted from the PDF, not assumed from the previous edition.'
    },
    {
      id: 'kalshi-lip',
      short: 'Kalshi liquidity programme',
      label: 'Kalshi Help Center — Liquidity Incentive Program',
      url: 'https://help.kalshi.com/en/articles/13823851-liquidity-incentive-program',
      date: '2026-12-11',
      note: 'Program end date 2027-01-01. US members only — international users are ineligible for rewards.'
    },
    {
      id: 'coindesk-states',
      short: 'CoinDesk on state blocks',
      label: 'CoinDesk — "Kalshi off-limits in multiple states"',
      url: 'https://www.coindesk.com/news-analysis/2026/08/21/kalshi-off-limits-in-multiple-states-as-prediction-markets-cftc-team-up-for-battle',
      date: '2026-10-21',
      note: 'Article published 2026-08-22. The publisher meters automated re-reads: the page loads the lede and then a paywall counter, so this is the last date it was read in full.'
    },
    {
      id: 'pm-fees',
      short: 'Polymarket fees',
      label: 'Polymarket Documentation — Fees (category table)',
      url: 'https://docs.polymarket.com/trading/fees',
      date: '2026-12-11',
      note: 'Flat rates per category: 0.05 for sports, finance, tech, election politics, combos and other, 0.01 for the rest, 0 for geopolitics. The table carries no effective date of its own; these rates replaced the 0.04–0.07 range the previous edition quoted.'
    },
    {
      id: 'pm-geo',
      short: 'Polymarket geoblocks',
      label: 'Polymarket Documentation — Geographic Restrictions',
      url: 'https://docs.polymarket.com/api-reference/geoblock',
      date: '2026-12-11',
      note: 'Three tiers: full block, close-only on frontend and API, close-only on the frontend. Seven OFAC jurisdictions sit in the first and 39 in the second; the frontend-only list is Ireland, Japan, Malta (sports only), the Netherlands and South Korea.'
    },
    {
      id: 'pm-rebates',
      short: 'Polymarket maker rebates',
      label: 'Polymarket Documentation — Maker Rebates Program',
      url: 'https://docs.polymarket.com/programs/maker-rebates',
      date: '2026-12-11',
      note: 'Rebates paid daily in pUSD, funded by taker fees. Tiers are volume-based now: nothing below $200,000 of 30-day maker weighted volume, then 3%, 7%, 10% and 15% of the taker fees your fills generated. Combos and zero-fee markets earn none.'
    },
    {
      id: 'pm-api',
      short: 'Polymarket API docs',
      label: 'Polymarket Documentation — APIs, SDKs and tools',
      url: 'https://docs.polymarket.com/',
      date: '2026-12-11'
    },
    {
      id: 'pm-markets',
      short: 'Polymarket markets',
      label: 'Polymarket — live markets',
      url: 'https://polymarket.com/markets',
      date: '2026-12-11'
    },
    {
      id: 'pm-us-fees',
      short: 'Polymarket US fee schedule',
      label: 'Polymarket US Documentation — Fee Schedule',
      url: 'https://docs.polymarket.us/fees',
      date: '2026-12-11',
      note: 'Schedule effective 2026-11-25. Taker coefficient is tiered by 30-day volume — 0.11 below $10,000, 0.10, 0.09, 0.0695 at $250,000+ — and API traders pay a flat 0.0695 with a 70% rebate through 2026-12-31. The combo curve is back at 0.06 and gains a 0.60 × p⁸ term at 1:00 PM ET on 2026-12-11. Taker rebates are paid daily, 3% to 30%.'
    },
    {
      id: 'pm-us-docs',
      short: 'Polymarket US docs',
      label: 'Polymarket US Documentation',
      url: 'https://docs.polymarket.us/',
      date: '2026-12-11'
    },
    {
      id: 'rh-fees',
      short: 'Robinhood event contracts overview',
      label: 'Robinhood Help Center — Event contracts overview',
      url: 'https://robinhood.com/us/en/support/articles/event-contracts-overview/',
      date: '2026-12-11',
      note: 'Probability-weighted commission from 2026-06-01. Maryland, Michigan and Nevada residents cannot trade sports contracts; Ohio and Louisiana cannot open new sports contracts; Utah cannot open new contracts in sports, culture, elections or politics. Eligibility and state restrictions on the same page.'
    },
    {
      id: 'rh-trading',
      short: 'Robinhood trading event contracts',
      label: 'Robinhood Help Center — Trading event contracts',
      url: 'https://robinhood.com/us/en/support/articles/trading-event-contracts/',
      date: '2026-12-11',
      note: 'States prediction markets are mobile-app only, view-only on web, and not available in Robinhood Legend.'
    },
    {
      id: 'rh-how',
      short: 'Robinhood event contract mechanics',
      label: 'Robinhood Help Center — How event contracts work',
      url: 'https://robinhood.com/us/en/support/articles/how-event-contracts-work/',
      date: '2026-12-11',
      note: 'Disclosures on this page and on the event-contracts overview now name the same four venues — KalshiEX, ForecastEX, Rothera and Crypto.com Derivatives North America. NADEX has dropped off both pages since the last edition.'
    },
    {
      id: 'rh-launch',
      short: 'Robinhood prediction markets launch',
      label: 'Robinhood Newsroom — Robinhood Launches Prediction Markets Hub (2025-03-17)',
      url: 'https://robinhood.com/us/en/newsroom/robinhood-prediction-markets-hub',
      date: '2026-12-11'
    },
    {
      id: 'rh-football',
      short: 'Robinhood football launch',
      label: 'Robinhood Newsroom — Pro and College Football Prediction Markets (2025-08-19)',
      url: 'https://robinhood.com/newsroom/pro-and-college-football-prediction-markets',
      date: '2026-12-11'
    },
    {
      id: 'rh-cryptocom',
      short: 'Robinhood / Crypto.com routing',
      label: 'Robinhood Newsroom — Teams Up With Crypto.com and OG.com (2026-09-08)',
      url: 'https://robinhood.com/us/en/newsroom/robinhood-cryptocom/',
      date: '2026-12-11',
      note: 'Football contracts routed to OG.com from 2026-09-08; Rothera routing began in June 2026.'
    },
    {
      id: 'rh-legend',
      short: 'Robinhood Legend market data',
      label: 'Robinhood Help Center — Market data sources for Robinhood Legend',
      url: 'https://robinhood.com/us/en/support/articles/market-data-sources-for-robinhood-legend/',
      date: '2026-12-11',
      note: 'States event contract positions do not appear in Legend.'
    },
    {
      id: 'rh-docs',
      short: 'Robinhood developer docs',
      label: 'Robinhood — Developer documentation (Crypto Trading API)',
      url: 'https://docs.robinhood.com/',
      date: '2026-12-11',
      note: 'Covers the Robinhood Crypto Trading API only. No event-contract section.'
    },
    {
      id: 'rh-learn',
      short: 'Robinhood prediction markets library',
      label: 'Robinhood Learn — Prediction markets explained',
      url: 'https://robinhood.com/us/en/learn/prediction-markets/',
      date: '2026-12-11',
      note: 'Its category guides (sports, politics, economics, climate, entertainment, technology, education, crypto) are the basis for the market-types column.'
    }
  ];

  const src = Object.fromEntries(sources.map((s) => [s.id, s])) as Record<string, Source>;

  type Venue = {
    slug: string;
    name: string;
    // Where the venue detail actually lives. Polymarket US is covered inside the comparison page
    // rather than in a profile of its own, so it points there instead of inventing a route.
    profileHref: string;
    profileLabel: string;
    product: string;
    accent: string;
    bestFor: string;
    fees: string;
    feeNote: string;
    feeSources: string[];
    markets: string;
    marketSources: string[];
    eligibility: string;
    eligibilitySources: string[];
    liquidity: string;
    liquiditySources: string[];
    api: string;
    apiSources: string[];
    watchOut: string;
  };

  // Ordered by who each venue suits, not by a score. No composite rankings: the honest
  // answer is that eligibility removes most options before fees are worth comparing.
  const venues: Venue[] = [
    {
      slug: 'kalshi',
      name: 'Kalshi',
      profileHref: '/tool/kalshi',
      profileLabel: 'FULL PROFILE',
      product: 'CFTC-regulated exchange',
      accent: 'neon-blue',
      bestFor: 'US traders who want a regulated exchange, a bank rail, and the widest event menu.',
      fees: '0.07 × contracts × p × (1 − p), rounded up — $1.75 per 100 at 50¢',
      feeNote:
        'Standard multiplier 1. Maker fees are zero on most series and apply only on the ones the schedule names. Combos carry maker fees at 50% of taker.',
      feeSources: ['kalshi-fees', 'kalshi-fee-pdf'],
      markets: 'Elections and midterms, politics, sports, culture, crypto, commodities, climate, economics, finance, tech and science, mentions.',
      marketSources: ['kalshi-fees'],
      eligibility:
        'US residents, plus the countries its Member Agreement still allows — the restricted list is Section VI of that document, not the marketing site, and runs to 58 jurisdictions in the current version, the UK, France, Italy, Poland and Australia among them. Sports contracts are blocked in several US states where regulators have won court orders.',
      eligibilitySources: ['kalshi-intl', 'kalshi-member-agreement', 'coindesk-states'],
      liquidity:
        'Runs a Liquidity Incentive Program — US members only, and dated to end 2027-01-01 — and keeps maker fees at zero on most of the book, a signal it is buying depth rather than charging for it.',
      liquiditySources: ['kalshi-lip', 'kalshi-fees'],
      api: 'Yes. REST, WebSocket and FIX for event contracts, plus a demo environment and a second API set for its perpetual futures.',
      apiSources: ['kalshi-api'],
      watchOut: 'Per-series fee exceptions and state blocks both change; read the schedule and the app, not a summary.'
    },
    {
      slug: 'polymarket',
      name: 'Polymarket',
      profileHref: '/tool/polymarket',
      profileLabel: 'FULL PROFILE',
      product: 'International, on-chain venue',
      accent: 'neon-green',
      bestFor: 'Traders outside the US who want self-custody, crypto rails and politics or geopolitics markets.',
      fees: '0.01 or 0.05 × shares × p × (1 − p) by category — $0.25 per 100 at 50¢ in most categories, $1.25 in sports, finance, tech and election politics, nothing in geopolitics',
      feeNote:
        'Makers are never charged. Geopolitics markets are fee-free, every combo pays the 0.05 combo rate whatever its legs, and there are no Polymarket fees to deposit or withdraw USDC.',
      feeSources: ['pm-fees'],
      markets: 'Politics, geopolitics, sports, esports, crypto, economics, finance, culture, tech, weather, mentions and combos.',
      marketSources: ['pm-fees', 'pm-markets'],
      eligibility:
        'Outside the US, and only in the jurisdictions its geoblock still serves. Seven OFAC-listed places and 39 countries are blocked or close-only on both frontend and API — the UK, France, Italy, Poland, Belgium, Australia, Brazil and Singapore among them — and Ireland, Japan, Malta (sports only), the Netherlands and South Korea are close-only on the frontend while the API stays open. An email address or a wallet is enough to open an account.',
      eligibilitySources: ['pm-geo'],
      liquidity:
        'Taker fees fund a maker rebate paid daily in pUSD, but it is now tiered by volume: nothing below $200,000 of 30-day maker weighted volume, rising to 15% of the fees your fills generated at $10m and above. Takers earn their own daily rebate — 10% at $200,000 of weighted volume, up to 60% at $75m.',
      liquiditySources: ['pm-rebates'],
      api: 'Yes. Documented CLOB API with SDKs; the same docs cover market data and order placement.',
      apiSources: ['pm-api'],
      watchOut: 'It is not one product: Polymarket US is a separate venue with separate fees, currency and users.'
    },
    {
      slug: 'polymarket-us',
      name: 'Polymarket US',
      profileHref: '/compare/polymarket-vs-kalshi',
      profileLabel: 'COMPARISON PAGE',
      product: 'CFTC-regulated US venue',
      accent: 'neon-green',
      bestFor: 'US traders who want Polymarket-style markets in USD with KYC and no wallet.',
      fees: 'Θ × contracts × p × (1 − p), Θ 0.11 below $10,000 of 30-day taker volume, then 0.10, 0.09 and 0.0695 at $250,000 — $2.75 per 100 at 50¢ for a small app account, $1.74 at the top tier; API traders flat 0.0695 with a 70% rebate',
      feeNote:
        'Combos take a second curve that adds 0.06 × (1 − p)⁴ to the same expression, and from 1:00 PM ET on 2026-12-11 a 0.60 × p⁸ term on top of that — $1.92 becoming $1.98 for a 50¢ 100-lot, $0.63 becoming $2.95 at 90¢. Maker rebate runs from −0.0035 to −0.0104 by tier and is applied at the trade, but the bottom tier — under $10m of prior-month maker volume — pays nothing. Taker rebates are paid daily, 3% to 30% by volume.',
      feeSources: ['pm-us-fees'],
      markets: 'Sports including table tennis, crypto, politics and economics — the categories its own fee schedule prices.',
      marketSources: ['pm-us-fees'],
      eligibility: 'US residents, with identity verification and a USD account.',
      eligibilitySources: ['pm-us-docs', 'pm-us-fees'],
      liquidity:
        'Pays makers a tiered rebate of up to about 15% and takers a daily rebate of 3% to 30%, both scaled to the previous month’s volume; combo fills earn no maker rebate. API takers get 70% of their fee back through 2026-12-31, which is the cheapest route on the venue while it runs.',
      liquiditySources: ['pm-us-fees'],
      api: 'Yes, but separate from the international docs — Polymarket US publishes its own documentation site.',
      apiSources: ['pm-us-docs'],
      watchOut:
        'The schedule was rewritten effective 2026-11-25, with a combo term arriving at 1:00 PM ET on 2026-12-11. A fee comparison written before those dates quotes numbers, and tiers, that no longer apply.'
    },
    {
      slug: 'robinhood',
      name: 'Robinhood',
      profileHref: '/tool/robinhood',
      profileLabel: 'FULL PROFILE',
      product: 'Brokerage reselling exchange contracts',
      accent: 'neon-green',
      bestFor: 'US Robinhood users who want event contracts inside an app and account they already have.',
      fees: '10% (5% with Gold) × contracts × p × (1 − p), capped at $0.01/contract — $1.00 per 100 at 50¢, before exchange fees',
      feeNote:
        'The cap binds across roughly 28¢–72¢, so the commission is $1.00 per 100 there with or without Gold. Partners add their own fee, up to about $0.01 per contract, on opening and closing.',
      feeSources: ['rh-fees'],
      markets: 'Sports and football, politics and elections, economics and financial data, crypto, climate and weather, commodities, entertainment, technology and education, plus custom combos of up to 10 legs on football and basketball.',
      marketSources: ['rh-learn', 'rh-fees'],
      eligibility:
        'US residents 18+, with an individual brokerage account plus a separately approved derivatives account. Maryland, Michigan and Nevada residents cannot trade sports contracts; Ohio and Louisiana residents cannot open new ones; Utah residents cannot open new contracts in sports, culture, elections or politics.',
      eligibilitySources: ['rh-fees'],
      liquidity:
        'Routes orders to KalshiEX, ForecastEX and Rothera — and, for a selection of football contracts since 2026-09-08, to Crypto.com’s Derivatives North America, which trades as OG.com — instead of running a book. 13.6 billion contracts traded on Robinhood in Q2 2026.',
      liquiditySources: ['rh-how', 'rh-cryptocom'],
      api: 'No. There is no published event-contract API, and trading is mobile-app only — view-only on web, absent from Legend.',
      apiSources: ['rh-trading', 'rh-legend', 'rh-docs'],
      watchOut: 'No order-book depth in the app, no desktop trading, and no way to automate it.'
    }
  ];

  const featured = new Set(venues.map((v) => v.slug).filter((s) => s !== 'polymarket-us'));
  const otherPlatforms = tools.filter(
    (t) => t.category === 'Platforms' && !featured.has(t.slug) && isToolActive(t as unknown as Tool)
  );
</script>

<svelte:head>
  <title>Best prediction market platforms — {EDITION} | predictiontools.directory</title>
  <meta
    name="description"
    content="A dated comparison of the main prediction market platforms: fees at the same trade, market types, who can trade where, liquidity signals and documented API access. Facts checked {LAST_UPDATED}."
  />
  <link rel="canonical" href="https://predictiontools.directory/compare/prediction-market-platforms" />

  <!-- Open Graph -->
  <meta property="og:type" content="article" />
  <meta property="og:title" content="Best prediction market platforms — {EDITION}" />
  <meta
    property="og:description"
    content="Fees, market types, eligibility, liquidity and API access for the main platforms, each with a source and a date checked."
  />
  <meta property="og:url" content="https://predictiontools.directory/compare/prediction-market-platforms" />
  <meta property="og:image" content={SOCIAL_IMAGE} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:site_name" content="predictiontools.directory" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:site" content="@predictiontools" />
  <meta name="twitter:title" content="Best prediction market platforms — {EDITION}" />
  <meta
    name="twitter:description"
    content="Same trade, four venues, with the arithmetic shown. Fees, access, liquidity and API access, checked {LAST_UPDATED}."
  />
  <meta name="twitter:image" content={SOCIAL_IMAGE} />

  <!-- JSON-LD -->
  {@html `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Best prediction market platforms — ' + EDITION,
    url: 'https://predictiontools.directory/compare/prediction-market-platforms',
    description:
      'A dated comparison of prediction market platforms: fees at the same trade, market types, eligibility, liquidity signals and documented API access.',
    datePublished: '2026-10-21',
    dateModified: LAST_UPDATED,
    author: {
      '@type': 'Organization',
      name: 'predictiontools.directory',
      url: 'https://predictiontools.directory'
    },
    about: [
      { '@type': 'SoftwareApplication', name: 'Kalshi', applicationCategory: 'Prediction Market', url: 'https://kalshi.com' },
      { '@type': 'SoftwareApplication', name: 'Polymarket', applicationCategory: 'Prediction Market', url: 'https://polymarket.com' },
      { '@type': 'SoftwareApplication', name: 'Polymarket US', applicationCategory: 'Prediction Market', url: 'https://polymarket.us' },
      { '@type': 'SoftwareApplication', name: 'Robinhood', applicationCategory: 'Prediction Market', url: 'https://robinhood.com/us/en/prediction-markets/' }
    ]
  })}</script>`}
</svelte:head>

<div class="max-w-6xl mx-auto">
  <!-- Breadcrumb -->
  <nav class="flex mb-8 font-mono text-xs sm:text-sm tracking-tight" aria-label="Breadcrumb">
    <ol class="flex items-center space-x-2 text-dim-gray">
      <li><a href="/" class="hover:text-white transition-colors">Home</a></li>
      <li class="flex items-center space-x-2">
        <span>/</span>
        <a href="/compare" class="text-gray-500 uppercase hover:text-white transition-colors">Compare</a>
      </li>
      <li class="flex items-center space-x-2">
        <span>/</span>
        <span class="text-white uppercase">Prediction market platforms</span>
      </li>
    </ol>
  </nav>

  <ArticleHero href="/compare/prediction-market-platforms" />

  <!-- Hero -->
  <header class="space-y-5 py-6 mb-8 border-b border-terminal-slate pb-8">
    <h1 class="text-3xl sm:text-5xl font-black font-sans tracking-tighter text-white uppercase leading-tight">
      Best prediction market<br />
      <span class="text-neon-green">platforms</span>
      <span class="text-gray-500 text-2xl sm:text-3xl align-middle ml-3">— {EDITION}</span>
    </h1>
    <p class="text-lg text-gray-300 max-w-3xl font-mono leading-relaxed">
      Four venues do most of the volume, and they are not interchangeable. Two are exchanges, one is
      a US-only version of an exchange, and one is a brokerage reselling other people's contracts.
      Below is what each charges on the same trade, who is allowed to use it, and what you can
      automate. Every number links to the source we read.
    </p>
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-gray-500">
      <span class="text-neon-green uppercase tracking-wider">Last updated {LAST_UPDATED}</span>
      <span class="text-terminal-slate">|</span>
      <span>Edition: {EDITION}</span>
      <span class="text-terminal-slate">|</span>
      <span>{sources.length} sources, listed at the bottom</span>
    </div>
  </header>

  <ArticleGuideNav
    verifiedDate={LAST_UPDATED}
    verifiedNote="{EDITION} edition · {sources.length} cited sources"
    summary={[
      {
        label: "Edition",
        value: EDITION,
        detail: `Next scheduled refresh: ${NEXT_EDITION}`
      },
      {
        label: "Core dimensions",
        value: "Fees, eligibility, liquidity, API",
        detail: "Same worked trade benchmarked across featured real-money & play-money venues"
      },
      {
        label: "Directory scope",
        value: `${tools.filter((t) => t.category === 'Platforms').length} platforms indexed`,
        detail: "Featured venues in the table plus remaining active platforms below"
      }
    ]}
    sections={[
      { id: "changes", label: "What changed" },
      { id: "how-to-pick", label: "How to pick", jump: true },
      { id: "table", label: "Comparison table (fees, eligibility, liquidity)", jump: true },
      { id: "venues", label: "Venue breakdowns" },
      { id: "more", label: "Rest of the platforms" },
      { id: "cadence", label: "How this page is kept current" },
      { id: "sources", label: "Sources" }
    ]}
  />

  <!-- What changed this edition -->
  <section class="mb-12" aria-labelledby="changes">
    <h2 id="changes" class="text-2xl font-black text-white uppercase tracking-tight mb-3 flex items-center">
      <span class="text-neon-green mr-2">◷</span> What changed since the last edition
    </h2>
    <div class="border-l-2 border-neon-green pl-5 space-y-3 font-mono text-sm text-gray-300 leading-relaxed">
      <p>
        Polymarket rewrote its fee table, and the range is gone. Every category now carries one flat
        rate: 0.05 for sports, finance, tech, election politics, combos and anything unclassified,
        0.01 for economics, culture, weather, mentions, other crypto and non-election politics, and
        nothing at all on geopolitics. A 100-contract politics trade at 50¢ that cost $1.00 in
        October now costs $0.25, and the same trade in crypto fell from $1.75 to $0.25 — only the
        five- and fifteen-minute bitcoin markets keep the 0.05 rate at $1.25. Its maker rebate moved
        with it: instead of a 15–25% share of the fee by category, it is now nothing below $200,000 of
        30-day maker volume and 3%, 7%, 10% or 15% above it, while taker rebates run from 10% to 60%
        <a href={src['pm-fees'].url} target="_blank" rel="noopener noreferrer"
          class="text-neon-green underline decoration-dotted underline-offset-2">(Polymarket, {src['pm-fees'].date})</a>.
      </p>
      <p>
        Polymarket US went the other way for small accounts. The flat 0.0695 coefficient became a
        tier: an app or web trader under $10,000 of 30-day volume now pays 0.11, which is $2.75 per
        100 at 50¢ rather than $1.74, and only accounts above $250,000 reach 0.0695. API traders keep
        the flat 0.0695 and get 70% of it rebated through 2026-12-31. Combos came back down — the
        October curve of 0.085 is 0.06 again, $1.92 rather than $2.00 — and then get dearer at the
        extremes from 1:00 PM ET today, when a 0.60 × p⁸ term joins the formula: $1.98 at 50¢, $2.95
        at 90¢
        <a href={src['pm-us-fees'].url} target="_blank" rel="noopener noreferrer"
          class="text-neon-green underline decoration-dotted underline-offset-2">(Polymarket US, {src['pm-us-fees'].date})</a>.
      </p>
      <p>
        Robinhood added three states to its no-new-contracts list: Ohio and Louisiana for sports,
        Utah for sports, culture, elections and politics, alongside the existing Maryland, Michigan
        and Nevada sports block. Its partner disclosures now name four venues — KalshiEX,
        ForecastEX, Rothera and Crypto.com Derivatives North America — and no longer NADEX
        <a href={src['rh-fees'].url} target="_blank" rel="noopener noreferrer"
          class="text-neon-green underline decoration-dotted underline-offset-2">(Robinhood, {src['rh-fees'].date})</a>.
        Kalshi held still on price: no upcoming changes, the multiplier is still 1, and the fee PDF
        is still the 2026-07-07 version. One correction from us, though — its Member Agreement names
        58 restricted jurisdictions, not 55, and Germany is not among them
        <a href={src['kalshi-member-agreement'].url} target="_blank" rel="noopener noreferrer"
          class="text-neon-green underline decoration-dotted underline-offset-2">(Kalshi, {src['kalshi-member-agreement'].date})</a>.
      </p>
    </div>
  </section>

  <!-- How to pick -->
  <section class="mb-12" aria-labelledby="how-to-pick">
    <h2 id="how-to-pick" class="text-2xl font-black text-white uppercase tracking-tight mb-3 flex items-center">
      <span class="text-neon-green mr-2">→</span> How to pick, in the order that matters
    </h2>
    <div class="border border-terminal-slate bg-terminal-dark p-6">
      <ol class="space-y-4 text-gray-300 font-mono text-sm leading-relaxed list-decimal list-inside">
        <li>
          <span class="text-white font-bold">Eligibility decides for most people.</span>
          Polymarket International is closed to the US and to a long list of countries; Polymarket US
          and Robinhood are US-only; Kalshi is the only one of the four that serves US residents and a
          set of international ones from the same account. If only one venue accepts you, the fee
          comparison is trivia.
        </li>
        <li>
          <span class="text-white font-bold">Then price the fee you will actually pay.</span>
          All four formulas scale with <code class="text-neon-green">p × (1 − p)</code>, so they
          converge near 50¢ and diverge at the extremes. Price the trade you intend to make, not the
          headline rate — a 10¢ longshot and a 90¢ favourite cost a fraction of a 50¢ trade on every
          venue here.
        </li>
        <li>
          <span class="text-white font-bold">Then check depth on the exact market.</span>
          None of these venues publishes a comparable depth figure, and market counts are not depth.
          Open the market, look at the spread and the size on the touch, and ask whether your order
          survives it. Robinhood does not show full book depth at all, which is its own answer for
          size-sensitive trading.
        </li>
        <li>
          <span class="text-white font-bold">Only then consider automation.</span>
          Kalshi and both Polymarket venues document APIs. Robinhood does not publish one for event
          contracts, and trading there is app-only, so any workflow you build around it is manual.
        </li>
      </ol>
      <p class="text-gray-400 font-mono text-xs leading-relaxed mt-5 pt-4 border-t border-terminal-slate">
        New to event contracts? What they are and how each venue came to be regulated is covered,
        with sources, in
        <a href="/research/prediction-markets" class="text-neon-green underline decoration-dotted underline-offset-2 hover:text-white transition-colors">what is a prediction market, and is Kalshi legal?</a>.
      </p>
    </div>
  </section>

  <!-- Comparison table -->
  <section class="mb-8" aria-labelledby="table">
    <h2 id="table" class="text-2xl font-black text-white uppercase tracking-tight mb-3 flex items-center">
      <span class="text-neon-green mr-2">⊞</span> The comparison
    </h2>
    <p class="text-gray-400 font-mono text-sm leading-relaxed mb-6">
      Prices are per 100 contracts held to settlement, bought at 50¢, calculated with each venue's own
      published formula. They exclude the exchange fee that Robinhood layers on top, which is noted in
      its row.
    </p>

    <div class="bg-terminal-dark border border-terminal-slate overflow-x-auto">
      <table class="w-full text-sm font-mono">
        <thead>
          <tr class="border-b border-terminal-slate">
            <th class="text-left px-5 py-3 text-gray-500 uppercase tracking-wider text-xs w-44">Platform</th>
            <th class="text-left px-5 py-3 text-gray-500 uppercase tracking-wider text-xs">Fees</th>
            <th class="text-left px-5 py-3 text-gray-500 uppercase tracking-wider text-xs">Market types</th>
            <th class="text-left px-5 py-3 text-gray-500 uppercase tracking-wider text-xs">Eligibility</th>
            <th class="text-left px-5 py-3 text-gray-500 uppercase tracking-wider text-xs">Liquidity signals</th>
            <th class="text-left px-5 py-3 text-gray-500 uppercase tracking-wider text-xs">API access</th>
          </tr>
        </thead>
        <tbody>
          {#each venues as venue, i}
            <tr class="border-b border-terminal-slate/50 {i % 2 === 0 ? 'bg-terminal-black/30' : ''} align-top">
              <td class="px-5 py-4">
                <a href={venue.profileHref} class="text-white font-bold hover:text-neon-green transition-colors">
                  {venue.name}
                </a>
                <div class="text-gray-500 text-xs mt-1">{venue.product}</div>
              </td>
              <td class="px-5 py-4 text-gray-300 text-xs leading-relaxed">
                <div class="text-neon-green/90 mb-1">{venue.fees}</div>
                <p class="text-gray-400">{venue.feeNote}</p>
                <div class="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                  {#each venue.feeSources as id}
                    <a href={src[id].url} target="_blank" rel="noopener noreferrer"
                      class="text-neon-blue hover:text-white underline decoration-dotted underline-offset-2 text-xs"
                      >{src[id].short} ({src[id].date})</a>
                  {/each}
                </div>
              </td>
              <td class="px-5 py-4 text-gray-300 text-xs leading-relaxed">
                <p>{venue.markets}</p>
                <div class="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                  {#each venue.marketSources as id}
                    <a href={src[id].url} target="_blank" rel="noopener noreferrer"
                      class="text-neon-blue hover:text-white underline decoration-dotted underline-offset-2 text-xs"
                      >{src[id].short} ({src[id].date})</a>
                  {/each}
                </div>
              </td>
              <td class="px-5 py-4 text-gray-300 text-xs leading-relaxed">
                <p>{venue.eligibility}</p>
                <div class="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                  {#each venue.eligibilitySources as id}
                    <a href={src[id].url} target="_blank" rel="noopener noreferrer"
                      class="text-neon-blue hover:text-white underline decoration-dotted underline-offset-2 text-xs"
                      >{src[id].short} ({src[id].date})</a>
                  {/each}
                </div>
              </td>
              <td class="px-5 py-4 text-gray-300 text-xs leading-relaxed">
                <p>{venue.liquidity}</p>
                <div class="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                  {#each venue.liquiditySources as id}
                    <a href={src[id].url} target="_blank" rel="noopener noreferrer"
                      class="text-neon-blue hover:text-white underline decoration-dotted underline-offset-2 text-xs"
                      >{src[id].short} ({src[id].date})</a>
                  {/each}
                </div>
              </td>
              <td class="px-5 py-4 text-gray-300 text-xs leading-relaxed">
                <p>{venue.api}</p>
                <div class="flex flex-wrap gap-x-3 gap-y-1 mt-2">
                  {#each venue.apiSources as id}
                    <a href={src[id].url} target="_blank" rel="noopener noreferrer"
                      class="text-neon-blue hover:text-white underline decoration-dotted underline-offset-2 text-xs"
                      >{src[id].short} ({src[id].date})</a>
                  {/each}
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs mt-6">
      <div class="border border-terminal-slate bg-terminal-black p-4">
        <div class="text-neon-green uppercase tracking-wider mb-2">Same trade, four venues</div>
        <p class="text-gray-400 leading-relaxed">
          100 contracts at 50¢: Kalshi $1.75, Polymarket US $2.75 at the retail tier and $1.74 at the
          top one, Polymarket International $0.25 in most categories and $1.25 in sports or election
          politics, Robinhood $1.00 before exchange fees.
        </p>
      </div>
      <div class="border border-terminal-slate bg-terminal-black p-4">
        <div class="text-neon-green uppercase tracking-wider mb-2">Where the arithmetic binds</div>
        <p class="text-gray-400 leading-relaxed">
          Robinhood's $0.01-per-contract cap makes its commission flat from roughly 28¢ to 72¢, then
          much cheaper toward 1¢ and 99¢. The others keep scaling with price uncertainty.
        </p>
      </div>
      <div class="border border-terminal-slate bg-terminal-black p-4">
        <div class="text-neon-green uppercase tracking-wider mb-2">Who pays nothing</div>
        <p class="text-gray-400 leading-relaxed">
          Makers on Polymarket International, always. Makers on Kalshi except on the series its
          schedule names. Polymarket US and Robinhood pay rebates or discounts rather than zero fees.
        </p>
      </div>
    </div>
  </section>

  <!-- Per-venue notes -->
  <section class="mb-12" aria-labelledby="venues">
    <div class="border-b border-terminal-slate pb-4 mb-6">
      <h2 id="venues" class="text-xl font-black text-white uppercase tracking-tight flex items-center">
        <span class="text-neon-green mr-2">#</span> What each venue is actually for
      </h2>
      <p class="text-gray-500 font-mono text-xs mt-2">
        Written as audience fit, not as a score. Full profiles, with the sourced detail, are one click
        down.
      </p>
    </div>

    <div class="space-y-5">
      {#each venues as venue}
        <div class="border border-terminal-slate bg-terminal-dark p-6">
          <div class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-3">
            <h3 class="text-2xl font-black uppercase tracking-tight text-white">
              <a href={venue.profileHref} class="hover:text-neon-green transition-colors">{venue.name}</a>
            </h3>
            <span class="text-xs font-mono text-gray-500 uppercase tracking-wider">{venue.product}</span>
          </div>
          <p class="text-gray-300 font-mono text-sm leading-relaxed mb-3">
            <span class="text-neon-green uppercase text-xs tracking-wider mr-2">Best for</span>{venue.bestFor}
          </p>
          <p class="text-gray-400 font-mono text-sm leading-relaxed mb-3">
            <span class="text-gray-500 uppercase text-xs tracking-wider mr-2">Watch out</span>{venue.watchOut}
          </p>
          <div class="flex flex-wrap gap-3 pt-2">
            <a
              href={venue.profileHref}
              class="inline-flex items-center justify-center px-4 py-2 border border-terminal-slate text-gray-400 hover:border-white hover:text-white transition-colors font-mono text-xs uppercase"
            >
              {venue.profileLabel}
            </a>
            {#if venue.profileHref !== '/compare/polymarket-vs-kalshi'}
            <a
              href="/compare/polymarket-vs-kalshi"
              class="inline-flex items-center justify-center px-4 py-2 border border-terminal-slate text-gray-400 hover:border-neon-green hover:text-neon-green transition-colors font-mono text-xs uppercase"
            >
              POLYMARKET VS KALSHI
            </a>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  </section>

  <!-- Rest of the directory -->
  <section class="mb-12" aria-labelledby="more">
    <div class="border-b border-terminal-slate pb-4 mb-6">
      <h2 id="more" class="text-xl font-black text-white uppercase tracking-tight flex items-center">
        <span class="text-neon-green mr-2">+</span> The rest of the platforms
      </h2>
      <p class="text-gray-500 font-mono text-xs mt-2">
        {otherPlatforms.length} more platforms in the directory, including the on-chain venues and the
        brokers. Each links to a profile with its own access and pricing notes.
      </p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {#each otherPlatforms as tool}
        <a
          href="/tool/{tool.slug}"
          class="border border-terminal-slate bg-terminal-dark p-4 hover:border-neon-green transition-colors group"
        >
          <div class="flex items-baseline justify-between gap-2 mb-2">
            <span class="text-white font-bold text-sm uppercase tracking-tight group-hover:text-neon-green transition-colors">
              {tool.name}
            </span>
            {#if tool.pricing}
              <span class="text-xs font-mono text-gray-500">{tool.pricing}</span>
            {/if}
          </div>
          <p class="text-gray-500 font-mono text-xs leading-relaxed">{tool.shortDescription}</p>
        </a>
      {/each}
    </div>
  </section>

  <!-- Cadence -->
  <section class="mb-12" aria-labelledby="cadence">
    <h2 id="cadence" class="text-2xl font-black text-white uppercase tracking-tight mb-3 flex items-center">
      <span class="text-neon-green mr-2">↻</span> How this page is kept current
    </h2>
    <div class="border border-terminal-slate bg-terminal-dark p-6 font-mono text-sm text-gray-300 leading-relaxed space-y-3">
      <p>
        This is a monthly edition. The next one is dated <span class="text-white">{NEXT_EDITION}</span>,
        and the edition date in the title is the date the facts were last checked.
      </p>
      <p>
        Each edition re-reads the four fee schedules, the two eligibility pages, the API
        documentation, and the newsroom posts for routing and launch changes. Anything that moved is
        edited in place and the edition date is bumped. If nothing moved, the date still moves only
        after the sources have been read again.
      </p>
      <p class="text-gray-400">
        Spotted a fee change, a country that should be listed differently, or a platform missing from
        the table? <a href="/submit" class="text-neon-green underline decoration-dotted underline-offset-2">Tell us</a>
        and it goes into the next edition.
      </p>
    </div>
  </section>

  <!-- Sources -->
  <section class="mb-10" aria-labelledby="sources">
    <h2 id="sources" class="text-xl font-black text-white uppercase tracking-tight mb-2 flex items-center">
      <span class="text-neon-green mr-2">↗</span> Sources
    </h2>
    <p class="text-gray-500 font-mono text-xs mb-4">
      Every figure above traces to one of these. The date is when we read it, and where the source
      publishes its own effective date we note that too. Fee schedules are read from the venue itself,
      never from a summary.
    </p>
    <ol class="space-y-3 font-mono text-xs">
      {#each sources as source, i}
        <li class="flex gap-3 border-b border-terminal-slate/40 pb-3">
          <span class="text-dim-gray shrink-0 w-6">{i + 1}.</span>
          <div class="min-w-0">
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              class="text-neon-blue hover:text-white underline decoration-dotted underline-offset-2 break-words"
              >{source.label}</a
            >
            <span class="text-gray-500 ml-2 whitespace-nowrap">checked {source.date}</span>
            {#if source.note}
              <p class="text-gray-500 mt-1 leading-relaxed">{source.note}</p>
            {/if}
          </div>
        </li>
      {/each}
    </ol>
  </section>

  <!-- Bottom note -->
  <div class="text-center py-6 border-t border-terminal-slate">
    <p class="text-gray-500 font-mono text-xs leading-relaxed max-w-2xl mx-auto">
      Nothing on this page is financial advice, and none of these venues pays for placement. Fees
      and eligibility change without notice — check them in the product before you trade, including
      the ones on this page.
    </p>
  </div>
	<BackToTop />

  <ArticleHero href="/compare/prediction-market-platforms" part="related" />
</div>
