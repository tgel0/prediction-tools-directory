<script lang="ts">
  import { SOCIAL_IMAGE } from "$lib/social";
  import { TERMS_LAST_UPDATED } from "$lib/legal";
</script>

<svelte:head>
  <title>Terms of Use — predictiontools.directory</title>
  <meta
    name="description"
    content="Terms of use for predictiontools.directory, an open-source directory of prediction market tools."
  />
  <link rel="canonical" href="https://predictiontools.directory/terms" />
  <meta property="og:image" content={SOCIAL_IMAGE} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content={SOCIAL_IMAGE} />
</svelte:head>

<div class="ng-wrap py-10 sm:py-14">
  <article class="ng-card mx-auto max-w-3xl p-7 sm:p-10">
    <span class="eyebrow">Legal</span>
    <h1 class="mt-3 font-sans text-[32px] sm:text-[40px] font-semibold tracking-[-0.035em] text-fg">
      Terms of Use
    </h1>
    <p class="mt-2 font-mono text-[12.5px] text-muted">Last updated: {TERMS_LAST_UPDATED}</p>

    <div class="mt-8 space-y-6 text-[15px] leading-relaxed text-fg-2">
      <section>
        <h2 class="font-sans text-[18px] font-semibold text-fg">1. Informational Directory Only</h2>
        <p class="mt-2">
          predictiontools.directory is an informational index of third-party prediction market tools and platforms. Nothing on this site is financial, legal, or trading advice.
        </p>
      </section>

      <section>
        <h2 class="font-sans text-[18px] font-semibold text-fg">2. Third-Party Services</h2>
        <p class="mt-2">
          Tools and trademarks belong to their respective makers. We are not affiliated with Polymarket, Kalshi, Manifold, or any listed venue unless explicitly stated. Verify eligibility and local regulations before using any prediction market service.
        </p>
      </section>

      <section>
        <h2 class="font-sans text-[18px] font-semibold text-fg">3. Open Source &amp; Corrections</h2>
        <p class="mt-2">
          The directory dataset is open source under the MIT license. To request a correction or removal, open an issue on GitHub or email
          <a href="mailto:support@predictiontools.directory" class="text-signal-deep hover:underline">
            support@predictiontools.directory
          </a>.
        </p>
      </section>
    </div>
  </article>
</div>
