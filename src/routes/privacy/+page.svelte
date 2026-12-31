<script lang="ts">
  import { SOCIAL_IMAGE } from "$lib/social";
  import { PRIVACY_LAST_UPDATED } from "$lib/legal";
</script>

<svelte:head>
  <title>Privacy Policy — predictiontools.directory</title>
  <meta
    name="description"
    content="Privacy policy for predictiontools.directory. We use cookie-free Plausible Analytics and collect no personal tracking data."
  />
  <link rel="canonical" href="https://predictiontools.directory/privacy" />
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
      Privacy Policy
    </h1>
    <p class="mt-2 font-mono text-[12.5px] text-muted">Last updated: {PRIVACY_LAST_UPDATED}</p>

    <div class="mt-8 space-y-6 text-[15px] leading-relaxed text-fg-2">
      <section>
        <h2 class="font-sans text-[18px] font-semibold text-fg">1. Introduction</h2>
        <p class="mt-2">
          predictiontools.directory ("we", "our", or "us") respects your privacy. This Privacy Policy explains how we collect, use, and protect your information when you visit our website.
        </p>
      </section>

      <section>
        <h2 class="font-sans text-[18px] font-semibold text-fg">2. Data Collection</h2>
        <p class="mt-2">
          We prioritize user privacy. We do not collect personal data such as names or phone numbers. We collect an email address only if you subscribe to our newsletter or contact us by email.
        </p>
        <p class="mt-2">
          We use <strong class="font-semibold text-fg">Plausible Analytics</strong>, a privacy-friendly analytics service that does not use cookies and does not track personal data. All site measurement is carried out anonymously.
        </p>
      </section>

      <section>
        <h2 class="font-sans text-[18px] font-semibold text-fg">3. Newsletter</h2>
        <p class="mt-2">
          If you subscribe to our newsletter, we collect your email address and the topics you choose (weekly dispatch, monthly report, and research articles). We use this information only to send you the emails you signed up for.
        </p>
        <p class="mt-2">
          We use <strong class="font-semibold text-fg">Resend</strong> to store subscriber records and to send newsletter emails. Resend processes this data on our behalf.
        </p>
        <p class="mt-2">
          Newsletter subscriptions use double opt-in. After you submit the signup form, we send a confirmation email. Your address is added to the mailing list only after you click the confirmation link in that email.
        </p>
        <p class="mt-2">
          You can unsubscribe at any time using the unsubscribe link included in every newsletter email, or by emailing
          <a href="mailto:support@predictiontools.directory" class="text-signal-deep hover:underline">support@predictiontools.directory</a>.
        </p>
      </section>

      <section>
        <h2 class="font-sans text-[18px] font-semibold text-fg">4. Third-Party Links</h2>
        <p class="mt-2">
          Our directory contains links to third-party websites (prediction tools, platforms, and repositories). We are not responsible for the privacy practices or content of these external sites.
        </p>
      </section>

      <section>
        <h2 class="font-sans text-[18px] font-semibold text-fg">5. Contact</h2>
        <p class="mt-2">
          If you have any questions about this Privacy Policy, please contact us at
          <a href="mailto:support@predictiontools.directory" class="text-signal-deep hover:underline">
            support@predictiontools.directory
          </a>.
        </p>
      </section>
    </div>
  </article>
</div>
