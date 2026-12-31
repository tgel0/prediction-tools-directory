<script lang="ts">
  import { page } from "$app/stores";
  import { SOCIAL_IMAGE } from "$lib/social";
</script>

<svelte:head>
  <title>{$page.status === 404 ? "Page not found" : ($page.error?.message ?? "Error")} — predictiontools.directory</title>
  <meta name="robots" content="noindex, nofollow" />
  <meta property="og:image" content={SOCIAL_IMAGE} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content={SOCIAL_IMAGE} />
</svelte:head>

<div class="ng-wrap py-10 sm:py-14">
  <article class="ng-card mx-auto max-w-2xl p-7 sm:p-10">
    <span class="eyebrow">{$page.status}</span>
    <h1 class="mt-3 font-sans text-[28px] sm:text-[36px] font-semibold tracking-[-0.035em] text-fg">
      {$page.status === 404 ? "Page not found" : ($page.error?.message ?? "Something went wrong")}
    </h1>
    <div class="mt-6 flex flex-wrap gap-3">
      <a href="/" class="ng-btn ng-btn-primary">Back to the directory</a>
      <a href="/compare" class="ng-btn">Compare</a>
    </div>
  </article>
</div>
