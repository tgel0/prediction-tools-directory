<script lang="ts">
  import { SOCIAL_IMAGE } from "$lib/social";
  import SplitMark from "$lib/components/SplitMark.svelte";

  const colors = [
    { name: "Paper", role: "Background", hex: "#F3F1EB", bg: "#F3F1EB", fg: "#0E0E0C" },
    { name: "Ink", role: "Text and primary surfaces", hex: "#0E0E0C", bg: "#0E0E0C", fg: "#F3F1EB" },
    { name: "Bone", role: "Sunken surfaces", hex: "#E9E6DD", bg: "#E9E6DD", fg: "#0E0E0C" },
    { name: "Stone", role: "Secondary text and labels", hex: "#7A776E", bg: "#7A776E", fg: "#F3F1EB" },
    { name: "Signal", role: "Accent, used sparingly", hex: "#FF4F1A", bg: "#FF4F1A", fg: "#FFFFFF", note: "Signal text: #D63A0B" }
  ];

  const darkColors = [
    { name: "Night", role: "Dark background", hex: "#0D0D0C" },
    { name: "Moon", role: "Dark-mode text", hex: "#F1EFE8" },
    { name: "Yes / Up", role: "Change over time only", hex: "#0F8F5B" },
    { name: "No / Down", role: "Change over time only", hex: "#CF3B3B" }
  ];

  const assets = [
    { file: "/favicon.svg", name: "Split mark / favicon", note: "SVG, 40 × 40" },
    { file: "/badge.svg", name: "“Listed on” badge, light", note: "SVG, 248 × 44" },
    { file: "/badge-dark.svg", name: "“Listed on” badge, dark", note: "SVG, 248 × 44" }
  ];

  const title = "Brand kit — predictiontools.directory";
  const description =
    "The predictiontools.directory visual identity: the Split mark, the Ink, Paper and Signal palette, typography, voice, and downloadable logo and badge files.";
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href="https://predictiontools.directory/brand" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content="https://predictiontools.directory/brand" />
  <meta property="og:image" content={SOCIAL_IMAGE} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content={SOCIAL_IMAGE} />
</svelte:head>

<div class="brand ng-wrap">
  <nav class="crumbs font-mono text-[12px] text-muted" aria-label="Breadcrumb">
    <a href="/" class="hover:text-fg">Directory</a> <span aria-hidden="true">/</span> <span class="text-fg">Brand kit</span>
  </nav>

  <!-- Cover -->
  <header class="cover">
    <div class="cover-top">
      <span class="eyebrow">Brand kit</span>
      <span class="eyebrow">predictiontools.directory</span>
    </div>
    <h1 class="h-display text-fg">Neutral<br /><em>ground.</em></h1>
    <div class="cover-art">
      <div class="hero-mark"><SplitMark size={220} /></div>
      <div class="manifesto">
        <p>
          Every venue in prediction markets owns a colour and a side. We own neither.
          predictiontools.directory is <em>the map, not the territory</em>: an open index that helps traders,
          builders and researchers find the right tool. The identity is built from the one interface everyone in
          this market already reads fluently: <em>the probability bar.</em>
        </p>
        <dl class="kv">
          <div><dt>Mark</dt><dd>The Split</dd></div>
          <div><dt>Typefaces</dt><dd>Geist · Instrument Serif</dd></div>
          <div><dt>Palette</dt><dd>Ink · Paper · Signal</dd></div>
          <div><dt>Type licence</dt><dd>Open (SIL OFL)</dd></div>
        </dl>
      </div>
    </div>
    <nav class="toc" aria-label="Brand kit sections">
      <a href="#mark">01 Mark</a>
      <a href="#colour">02 Colour</a>
      <a href="#type">03 Type</a>
      <a href="#voice">04 Voice</a>
      <a href="#assets">05 Downloads</a>
    </nav>
  </header>

  <!-- Principles -->
  <section class="chap">
    <div class="chap-h">
      <span class="eyebrow">The idea</span>
      <h2 class="h-section text-fg">Neutral, <em>never bland.</em></h2>
      <p class="lede">
        Prediction markets are loud: neon terminals, meme-driven venues, one venue's colour against another's.
        We look like the reference, not a participant.
      </p>
    </div>
    <div class="pillars">
      <div class="pillar">
        <span class="eyebrow">01</span>
        <h3>Neutral, <em>never bland.</em></h3>
        <p>No venue colours and no side-taking. Character comes from typography, data and craft, not from hue.</p>
      </div>
      <div class="pillar">
        <span class="eyebrow">02</span>
        <h3>Checked, <em>visibly.</em></h3>
        <p>Facts carry the date they were checked and link to a source. "Last verified" is part of the interface.</p>
      </div>
      <div class="pillar">
        <span class="eyebrow">03</span>
        <h3>Open, <em>by default.</em></h3>
        <p>The dataset is public on GitHub, and the design puts the data itself on show.</p>
      </div>
    </div>
  </section>

  <!-- Mark -->
  <section class="chap" id="mark">
    <div class="chap-h">
      <span class="eyebrow">01 — The mark</span>
      <h2 class="h-section text-fg">The Split. <em>A market in one glyph.</em></h2>
      <p class="lede">
        Two bars of unequal width, like the Yes and No sides of a market, divided by a signal line: the forecast.
        It reads as a probability bar and as a directory seen in columns.
      </p>
    </div>
    <div class="grid-2">
      <div class="panel mark-panel">
        <span class="eyebrow">The Split</span>
        <div class="mark-big"><SplitMark size={180} /></div>
        <p class="note">Clear space: keep at least a quarter of the mark's width free on every side.</p>
      </div>
      <div class="panel">
        <span class="eyebrow">Scales down to 16 px</span>
        <div class="sizes">
          {#each [96, 48, 32, 20, 16] as s}
            <div><SplitMark size={s} /><span>{s}</span></div>
          {/each}
        </div>
        <span class="eyebrow lock-label">Primary lockup</span>
        <div class="lockup">
          <SplitMark size={36} />
          <span class="wm">predictiontools<span class="tld">.directory</span></span>
        </div>
        <div class="lockup inverse">
          <SplitMark size={36} />
          <span class="wm">predictiontools<span class="tld">.directory</span></span>
        </div>
      </div>
    </div>
  </section>

  <!-- Colour -->
  <section class="chap" id="colour">
    <div class="chap-h">
      <span class="eyebrow">02 — Colour</span>
      <h2 class="h-section text-fg">Ink, paper, <em>and one signal.</em></h2>
      <p class="lede">
        A warm, print-like neutral base with a single high-energy accent. Signal is used sparingly, only to point
        to where to look next.
      </p>
    </div>
    <div class="swatches">
      {#each colors as c}
        <div class="sw" style="background:{c.bg};color:{c.fg}">
          <span class="sw-role">{c.role}</span>
          <div>
            <h3>{c.name}</h3>
            <div class="hex">{c.hex}{#if c.note}<br />{c.note}{/if}</div>
          </div>
        </div>
      {/each}
    </div>
    <div class="data-sw">
      {#each darkColors as c}
        <div>
          <i style="background:{c.hex}"></i>
          <div><b>{c.name}</b><span>{c.hex} · {c.role}</span></div>
        </div>
      {/each}
    </div>
    <p class="note">
      Probabilities are drawn in ink against bone, never red against green, so the directory stays neutral on
      outcomes. Green and red are reserved for change over time.
    </p>
  </section>

  <!-- Type -->
  <section class="chap" id="type">
    <div class="chap-h">
      <span class="eyebrow">03 — Typography</span>
      <h2 class="h-section text-fg">Engineered sans, <em>editorial italic.</em></h2>
      <p class="lede">
        Geist carries the interface. Instrument Serif Italic adds a human, newsroom voice, used for a few words at
        the end of a headline. Geist Mono is for numbers and metadata. All three are open-source.
      </p>
    </div>
    <div class="faces">
      <div class="panel face">
        <span class="eyebrow">Interface and headlines</span>
        <div class="nm">Geist</div>
        <p class="note">Variable weight. Tight tracking at display sizes.</p>
      </div>
      <div class="panel face">
        <span class="eyebrow">Emphasis only</span>
        <div class="nm serif"><em>Instrument Serif Italic</em></div>
        <p class="note">A few words, always at the end of a headline, never in controls.</p>
      </div>
      <div class="panel face">
        <span class="eyebrow">Data and labels</span>
        <div class="nm mono">Geist Mono 0123456789</div>
        <p class="note">Tabular figures. Uppercase labels with wide letter spacing.</p>
      </div>
    </div>
    <div class="panel specimen">
      <span class="eyebrow">Headline specimen</span>
      <p class="spec-display">Every tool for trading <em>the future.</em></p>
    </div>
  </section>

  <!-- Voice -->
  <section class="chap" id="voice">
    <div class="chap-h">
      <span class="eyebrow">04 — Voice</span>
      <h2 class="h-section text-fg">Precise. Calm. <em>A little dry.</em></h2>
      <p class="lede">
        We write like a good data desk: specific numbers, short sentences, no hype. We describe tools; we never
        pick winners on markets.
      </p>
    </div>
    <div class="voice">
      <div class="do"><span class="lab">Do</span>Tools for Polymarket, Kalshi and other venues. Checked by hand.</div>
      <div class="dont"><span class="lab">Don't</span>🚀 The ULTIMATE alpha hub to 100x your bets!!</div>
      <div class="do"><span class="lab">Do</span>Free tier covers 3 alerts a day. Paid plans from $19/mo (checked 27 Dec 2026).</div>
      <div class="dont"><span class="lab">Don't</span>Super affordable pricing for everyone!</div>
      <div class="do"><span class="lab">Do</span>Polymarket vs Kalshi: fees, access, liquidity and tooling.</div>
      <div class="dont"><span class="lab">Don't</span>Why Kalshi is crushing Polymarket in 2026</div>
    </div>
    <p class="note">The pricing line is an example of the format, not a quote from a listing.</p>
  </section>

  <!-- Downloads -->
  <section class="chap" id="assets">
    <div class="chap-h">
      <span class="eyebrow">05 — Downloads</span>
      <h2 class="h-section text-fg">Logo and <em>badge files.</em></h2>
      <p class="lede">
        Use the mark and wordmark to refer to predictiontools.directory, for example in an article or a list of
        resources. Please don't alter the mark or use it to suggest endorsement.
      </p>
    </div>
    <ul class="assets">
      {#each assets as a}
        <li>
          <span class="asset-preview" class:dark={a.file.includes("dark")}>
            <img src={a.file} alt={a.name} />
          </span>
          <span class="asset-meta">
            <b>{a.name}</b>
            <span>{a.note}</span>
          </span>
          <a class="ng-btn !h-9 !px-4 !text-[13px]" href={a.file} download>Download SVG</a>
        </li>
      {/each}
    </ul>
    <div class="panel badge-code">
      <span class="eyebrow">Listed on predictiontools.directory?</span>
      <p class="lede small">Embed the badge on your site. It links back to the directory.</p>
      <pre><code>&lt;a href="https://predictiontools.directory" target="_blank" rel="noopener"&gt;&lt;img src="https://predictiontools.directory/badge.svg" alt="Listed on predictiontools.directory" width="248" height="44" /&gt;&lt;/a&gt;</code></pre>
      <p class="note">For dark backgrounds use <code>/badge-dark.svg</code>. To link to your own listing, replace the link with <code>https://predictiontools.directory/tool/&lt;your-tool&gt;</code>.</p>
    </div>
    <p class="contact">
      Questions about the brand or press enquiries:
      <a href="mailto:support@predictiontools.directory?subject=Brand%20or%20press">support@predictiontools.directory</a>
    </p>
  </section>
</div>

<style>
  .brand {
    padding-top: 28px;
    padding-bottom: 24px;
  }
  .crumbs {
    display: flex;
    gap: 8px;
  }
  .cover {
    padding: 36px 0 8px;
  }
  .cover-top {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }
  .cover h1 {
    margin-top: 20px;
  }
  .cover-art {
    margin-top: 36px;
    display: grid;
    grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
    gap: 20px;
  }
  .hero-mark {
    display: grid;
    place-items: center;
    min-height: 280px;
    border-radius: var(--r-lg);
    background: var(--bg-sunken);
    border: 1px solid var(--line);
  }
  .manifesto {
    border: 1px solid var(--line);
    border-radius: var(--r-lg);
    background: var(--card);
    padding: clamp(22px, 3vw, 36px);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 28px;
  }
  .manifesto p {
    margin: 0;
    font-size: clamp(17px, 1.7vw, 22px);
    line-height: 1.45;
    letter-spacing: -0.015em;
    color: var(--fg);
  }
  .manifesto em {
    font-family: var(--serif);
    font-style: italic;
    font-size: 1.08em;
  }
  .kv {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    margin: 0;
    border-top: 1px solid var(--line);
    padding-top: 18px;
  }
  .kv dt {
    font-family: var(--mono);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.07em;
    color: var(--muted);
  }
  .kv dd {
    margin: 6px 0 0;
    font-weight: 560;
    letter-spacing: -0.015em;
    color: var(--fg);
  }
  .toc {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
    margin-top: 24px;
    font-family: var(--mono);
    font-size: 12px;
    color: var(--fg-2);
  }
  .toc a:hover {
    color: var(--signal-deep);
  }
  .chap {
    margin-top: clamp(56px, 7vw, 96px);
    padding-top: 28px;
    border-top: 1px solid var(--line);
  }
  .chap-h h2 {
    margin-top: 12px;
  }
  .lede {
    margin: 14px 0 0;
    max-width: 62ch;
    font-size: 16px;
    line-height: 1.55;
    color: var(--fg-2);
  }
  .lede.small {
    font-size: 14.5px;
  }
  .panel {
    border: 1px solid var(--line);
    border-radius: var(--r-lg);
    background: var(--card);
    padding: clamp(20px, 2.4vw, 28px);
  }
  .note {
    margin: 14px 0 0;
    font-size: 13px;
    line-height: 1.5;
    color: var(--muted);
  }
  .pillars {
    margin-top: 28px;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }
  .pillar {
    border-top: 2px solid var(--fg);
    padding-top: 16px;
  }
  .pillar h3 {
    margin: 10px 0 8px;
    font-size: 22px;
    font-weight: 560;
    letter-spacing: -0.03em;
  }
  .pillar h3 em,
  .h-section em {
    font-family: var(--serif);
    font-style: italic;
    font-weight: 400;
  }
  .pillar p {
    margin: 0;
    font-size: 14.5px;
    line-height: 1.55;
    color: var(--fg-2);
  }
  .grid-2 {
    margin-top: 28px;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
    gap: 16px;
  }
  .mark-panel {
    display: flex;
    flex-direction: column;
  }
  .mark-big {
    flex: 1;
    display: grid;
    place-items: center;
    padding: 28px 0;
  }
  .sizes {
    display: flex;
    align-items: flex-end;
    flex-wrap: wrap;
    gap: 22px;
    margin-top: 18px;
  }
  .sizes div {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--muted);
  }
  .lock-label {
    display: block;
    margin-top: 32px;
  }
  .lockup {
    margin-top: 12px;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 18px 20px;
    border: 1px solid var(--line);
    border-radius: var(--r);
    background: var(--bg);
    color: var(--fg);
  }
  .lockup.inverse {
    background: #0e0e0c;
    color: #f3f1eb;
    border-color: #0e0e0c;
    --fg: #f3f1eb;
    --bg: #0e0e0c;
  }
  .wm {
    font-weight: 600;
    font-size: clamp(18px, 2.2vw, 28px);
    letter-spacing: -0.035em;
  }
  .tld {
    font-family: var(--mono);
    font-weight: 400;
    font-size: 0.66em;
    color: var(--muted);
  }
  .lockup.inverse .tld {
    color: #8e8b81;
  }
  .swatches {
    margin-top: 28px;
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 12px;
  }
  .sw {
    min-height: 190px;
    border: 1px solid var(--line);
    border-radius: var(--r);
    padding: 16px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .sw-role {
    font-family: var(--mono);
    font-size: 11px;
    opacity: 0.75;
  }
  .sw h3 {
    margin: 0 0 6px;
    font-size: 22px;
    font-weight: 560;
    letter-spacing: -0.03em;
  }
  .hex {
    font-family: var(--mono);
    font-size: 12px;
    line-height: 1.45;
    opacity: 0.85;
  }
  .data-sw {
    margin-top: 16px;
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }
  .data-sw > div {
    display: flex;
    align-items: center;
    gap: 12px;
    border: 1px solid var(--line);
    border-radius: var(--r);
    padding: 12px 14px;
    background: var(--card);
  }
  .data-sw i {
    width: 28px;
    height: 28px;
    border-radius: 8px;
    border: 1px solid var(--line-strong);
    flex: none;
  }
  .data-sw b {
    display: block;
    font-size: 14px;
    font-weight: 560;
  }
  .data-sw span {
    font-family: var(--mono);
    font-size: 11.5px;
    color: var(--muted);
  }
  .faces {
    margin-top: 28px;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }
  .nm {
    margin-top: 18px;
    font-size: clamp(26px, 3vw, 38px);
    font-weight: 560;
    letter-spacing: -0.04em;
    line-height: 1.05;
  }
  .nm.serif {
    font-family: var(--serif);
    font-weight: 400;
    font-size: clamp(26px, 2.8vw, 36px);
  }
  .nm.mono {
    font-family: var(--mono);
    font-weight: 450;
    font-size: clamp(18px, 2vw, 24px);
    letter-spacing: -0.03em;
  }
  .specimen {
    margin-top: 16px;
  }
  .spec-display {
    margin: 18px 0 0;
    font-size: clamp(36px, 6.4vw, 84px);
    font-weight: 560;
    line-height: 0.95;
    letter-spacing: -0.052em;
  }
  .spec-display em {
    font-family: var(--serif);
    font-style: italic;
    font-weight: 400;
    font-size: 1.06em;
  }
  .voice {
    margin-top: 28px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px 16px;
  }
  .voice > div {
    display: flex;
    gap: 14px;
    align-items: baseline;
    border: 1px solid var(--line);
    border-radius: var(--r);
    padding: 14px 16px;
    font-size: 15px;
    line-height: 1.45;
    background: var(--card);
  }
  .voice .dont {
    color: var(--muted);
    background: transparent;
  }
  .lab {
    flex: none;
    font-family: var(--mono);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.07em;
  }
  .do .lab {
    color: var(--signal-deep);
  }
  .assets {
    list-style: none;
    margin: 28px 0 0;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: var(--r-lg);
    background: var(--card);
    overflow: hidden;
  }
  .assets li {
    display: flex;
    align-items: center;
    gap: 18px;
    padding: 16px 20px;
    border-bottom: 1px solid var(--line);
  }
  .assets li:last-child {
    border-bottom: 0;
  }
  .asset-preview {
    flex: none;
    width: 150px;
    height: 64px;
    display: grid;
    place-items: center;
    border-radius: var(--r-sm);
    background: var(--bg-sunken);
  }
  .asset-preview.dark {
    background: #0d0d0c;
  }
  .asset-preview img {
    max-width: 130px;
    max-height: 44px;
  }
  .asset-meta {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .asset-meta b {
    font-weight: 560;
  }
  .asset-meta span {
    font-family: var(--mono);
    font-size: 12px;
    color: var(--muted);
  }
  .badge-code {
    margin-top: 16px;
  }
  .badge-code pre {
    margin: 14px 0 0;
    overflow-x: auto;
    padding: 14px;
    border-radius: var(--r-sm);
    background: var(--bg-sunken);
    font-family: var(--mono);
    font-size: 12px;
    line-height: 1.5;
    white-space: pre-wrap;
    word-break: break-all;
  }
  .contact {
    margin-top: 24px;
    font-size: 14.5px;
    color: var(--fg-2);
  }
  .contact a {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  code {
    font-family: var(--mono);
    font-size: 0.92em;
  }

  @media (max-width: 900px) {
    .cover-art,
    .grid-2 {
      grid-template-columns: 1fr;
    }
    .swatches {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .pillars,
    .faces {
      grid-template-columns: 1fr;
    }
    .data-sw {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .kv {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 640px) {
    .voice {
      grid-template-columns: 1fr;
    }
    .hero-mark {
      min-height: 220px;
    }
    .hero-mark :global(svg) {
      width: 150px;
      height: 150px;
    }
    .assets li {
      flex-wrap: wrap;
      gap: 12px;
    }
    .asset-preview {
      width: 120px;
    }
  }
</style>
