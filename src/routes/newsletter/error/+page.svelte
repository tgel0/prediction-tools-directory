<script lang="ts">
  import { SOCIAL_IMAGE } from "$lib/social";
  import { onMount } from "svelte";
  // Read on the client: the page is prerendered, so the query string isn't known at build time.
  let reason: string | null = null;
  onMount(() => {
    reason = new URLSearchParams(window.location.search).get("reason");
  });
  $: detail =
    reason === "expired"
      ? "This confirmation link has expired. Confirmation links are valid for 48 hours."
      : reason === "server"
        ? "We couldn't confirm your subscription right now because of a temporary error. Please try the link again in a few minutes."
        : reason === "rate_limited"
          ? "Too many attempts. Please try again in a few minutes."
          : "This confirmation link is invalid or incomplete.";
</script>

<svelte:head>
  <title>Confirmation link problem — predictiontools.directory</title>
  <meta name="robots" content="noindex, nofollow" />
  <meta property="og:image" content={SOCIAL_IMAGE} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content={SOCIAL_IMAGE} />
</svelte:head>

<div class="ng-wrap py-10 sm:py-14">
  <article class="ng-card mx-auto max-w-2xl p-7 sm:p-10">
    <span class="eyebrow">Newsletter</span>
    <h1 class="mt-3 font-sans text-[28px] sm:text-[36px] font-semibold tracking-[-0.035em] text-fg">
      We couldn't confirm your subscription
    </h1>
    <p class="mt-4 text-[15px] leading-relaxed text-fg-2">{detail}</p>
    <p class="mt-3 text-[15px] leading-relaxed text-fg-2">
      You can subscribe again from the newsletter section on the homepage to get a new confirmation email. If the problem continues, email
      <a href="mailto:support@predictiontools.directory" class="text-signal-deep hover:underline">support@predictiontools.directory</a>.
    </p>
    <div class="mt-6 flex flex-wrap gap-3">
      <a href="/#newsletter" class="ng-btn ng-btn-primary">Subscribe again</a>
      <a href="/" class="ng-btn">Back to the directory</a>
    </div>
  </article>
</div>
