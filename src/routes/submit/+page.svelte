<script lang="ts">
  import { SOCIAL_IMAGE } from "$lib/social";
  import toolsData from "$lib/data/tools.json";
  import GitHubIcon from "$lib/components/GitHubIcon.svelte";
</script>

<svelte:head>
  <title>Submit a Tool — predictiontools.directory</title>
  <meta
    name="description"
    content="Submit a prediction market tool, terminal, analytics dashboard, bot, or API to predictiontools.directory via GitHub pull request or issue."
  />
  <link rel="canonical" href="https://predictiontools.directory/submit" />
  <meta property="og:image" content={SOCIAL_IMAGE} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content={SOCIAL_IMAGE} />
</svelte:head>

<div class="ng-wrap py-10 sm:py-14">
  <div class="mx-auto max-w-4xl">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <span class="eyebrow">Contribute · Open Source</span>
      <a href="/#recent" class="font-mono text-[12.5px] text-signal-deep hover:underline">
        ← Browse newest listings ({toolsData.length} tools)
      </a>
    </div>

    <h1 class="h-display mt-3 text-fg">
      Submit a <em>tool</em>
    </h1>
    <p class="mt-4 max-w-2xl text-[16px] leading-relaxed text-fg-2">
      Built a prediction market terminal, analytics site, bot, or API — or spotted one we missed? Listings are free, hand-verified, and live in our open-source repository.
    </p>

    <div class="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
      <!-- Option 1: PR -->
      <div class="ng-card flex flex-col justify-between p-7">
        <div>
          <span class="rounded-full bg-signal-wash px-2.5 py-0.5 font-mono text-[11px] font-medium text-signal-deep">
            Fastest
          </span>
          <h2 class="mt-4 font-sans text-[22px] font-semibold tracking-[-0.025em] text-fg">
            Submit a Pull Request
          </h2>
          <p class="mt-2 text-[14.5px] leading-relaxed text-fg-2">
            Add your tool directly to <code class="rounded bg-bg-sunken px-1.5 py-0.5 font-mono text-[12.5px] text-fg">src/lib/data/tools.json</code>, run <code class="rounded bg-bg-sunken px-1.5 py-0.5 font-mono text-[12.5px] text-fg">npm run validate:data</code>, and open a PR.
          </p>
        </div>

        <a
          href="https://github.com/tgel0/prediction-tools-directory/edit/main/src/lib/data/tools.json"
          target="_blank"
          rel="noopener noreferrer"
          class="ng-btn ng-btn-primary mt-7 w-full"
        >
          <GitHubIcon size={15} />
          Open Pull Request ↗
        </a>
      </div>

      <!-- Option 2: Issue -->
      <div class="ng-card flex flex-col justify-between p-7">
        <div>
          <span class="rounded-full border border-line bg-bg-sunken px-2.5 py-0.5 font-mono text-[11px] text-muted">
            No code needed
          </span>
          <h2 class="mt-4 font-sans text-[22px] font-semibold tracking-[-0.025em] text-fg">
            Request a Tool via Issue
          </h2>
          <p class="mt-2 text-[14.5px] leading-relaxed text-fg-2">
            Fill out our structured GitHub issue form with the tool name, URL, category, and supported venues — we'll verify and add it for you.
          </p>
        </div>

        <a
          href="https://github.com/tgel0/prediction-tools-directory/issues/new?template=tool_request.yml"
          target="_blank"
          rel="noopener noreferrer"
          class="ng-btn mt-7 w-full"
        >
          <GitHubIcon size={15} />
          Create GitHub Issue ↗
        </a>
      </div>
    </div>

    <!-- Schema quick reference -->
    <div class="mt-10 overflow-hidden rounded-xl border border-line bg-card">
      <div class="flex items-center justify-between gap-3 border-b border-line bg-bg-sunken px-4 py-2.5 font-mono text-[12px] text-muted">
        <span class="truncate whitespace-nowrap text-fg">src/lib/data/tools.json</span>
        <span class="flex-none">Example entry</span>
      </div>
      <pre class="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-fg-2"><code>&#123;
  "id": "example-tool",
  "name": "Example Tool",
  "slug": "example-tool",
  "shortDescription": "One-line summary under 120 characters.",
  "description": "Longer factual description of what the tool does and who it is for.",
  "category": "Data &amp; Analytics",
  "url": "https://example.com",
  "xUrl": "https://x.com/exampletool",
  "supportedMarkets": ["Polymarket", "Kalshi"],
  "pricing": "Freemium",
  "access": "Public",
  "status": "active",
  "tags": ["Analytics", "Odds"]
&#125;</code></pre>
    </div>

    <div class="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[13.5px] text-muted">
      <span>
        Need to update or remove an existing listing? Email
        <a href="mailto:support@predictiontools.directory" class="text-signal-deep hover:underline">
          support@predictiontools.directory
        </a>.
      </span>
      <a href="/#recent" class="font-mono text-[12.5px] text-fg hover:text-signal-deep">
        See recently added tools →
      </a>
    </div>
  </div>
</div>
