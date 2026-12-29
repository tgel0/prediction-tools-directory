<script lang="ts">
  import type { ArticleCover } from "$lib/data/articles";

  export let cover: ArticleCover;
  /** "card" for article cards, "hero" for the wide cover at the top of an article. */
  export let size: "card" | "hero" = "card";

  const clampSplit = (n: number | undefined) => Math.min(80, Math.max(20, n ?? 50));
</script>

<div class="ac ac-{size}" aria-hidden="true">
  {#if cover.kind === "vs"}
    <div class="cv-vs" style="--a:{clampSplit(cover.split)}%;--b:{100 - clampSplit(cover.split)}%">
      <div class="l">
        <span class="num">{cover.leftMeta ?? ""}</span>
        <span class="nm">{cover.left}</span>
      </div>
      <div class="r">
        <span class="num">{cover.rightMeta ?? ""}</span>
        <span class="nm">{cover.right}</span>
      </div>
      <span class="split"></span>
    </div>
  {:else if cover.kind === "edition"}
    <div class="cv-ed">
      <span class="eyebrow">{cover.eyebrow}</span>
      <div class="ed-bottom">
        <div class="big">{cover.big}{#if cover.unit}<sup>{cover.unit}</sup>{/if}</div>
        <div class="stack">
          {#each cover.bars as h, i}
            <i style="height:{h}%" class:lead={i === 0}></i>
          {/each}
        </div>
      </div>
    </div>
  {:else if cover.kind === "curve"}
    <div class="cv-cu">
      <span class="lab">{cover.label}</span>
      <span class="val">{cover.value}</span>
      <svg viewBox="0 0 400 250" preserveAspectRatio="none">
        <path d="M0 210 C 40 205, 60 190, 90 196 S 140 150, 170 160 S 220 120, 250 128 S 300 90, 330 98 S 370 80, 400 84 L400 250 L0 250Z" fill="var(--fg)" opacity=".06" />
        <path class="ln" d="M0 210 C 40 205, 60 190, 90 196 S 140 150, 170 160 S 220 120, 250 128 S 300 90, 330 98 S 370 80, 400 84" fill="none" stroke="var(--fg)" stroke-width="2" />
        <line x1="0" x2="400" y1="95" y2="95" stroke="var(--line-strong)" stroke-dasharray="3 5" />
        <circle cx="392" cy="86" r="5" fill="var(--signal)" />
      </svg>
    </div>
  {:else}
    <div class="cv-alt">
      <div class="subject">
        <span class="num">Alternatives to</span>
        <span class="nm">{cover.subject}</span>
      </div>
      <ol class="alts">
        {#each cover.alternatives as alt, i}
          <li><span class="n">{String(i + 1).padStart(2, "0")}</span><span class="an">{alt}</span></li>
        {/each}
      </ol>
      <span class="split"></span>
    </div>
  {/if}
</div>

<style>
  .ac {
    position: relative;
    overflow: hidden;
    background: var(--bg-sunken);
    aspect-ratio: 16 / 10;
  }
  .ac-hero {
    aspect-ratio: 24 / 7;
    border: 1px solid var(--line);
    border-radius: var(--r-lg);
  }
  @media (max-width: 640px) {
    .ac-hero {
      aspect-ratio: 16 / 9;
    }
  }

  /* Cover: versus — ink against bone, divided by the signal line */
  .cv-vs {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: minmax(0, var(--a)) minmax(0, var(--b));
    transition: grid-template-columns 1s var(--ease);
  }
  .cv-vs > div {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 22px;
    min-width: 0;
  }
  .cv-vs .l {
    background: var(--fg);
    color: var(--bg);
  }
  .cv-vs .r {
    background: var(--bg-sunken);
    color: var(--fg);
  }
  .nm {
    font-family: var(--serif);
    font-style: italic;
    font-weight: 400;
    font-size: clamp(28px, 3.2vw, 44px);
    line-height: 1;
    letter-spacing: -0.02em;
    overflow-wrap: normal;
    word-break: normal;
    hyphens: none;
  }
  .ac-card .nm {
    font-size: clamp(22px, 1.9vw, 30px);
  }
  .ac-card .cv-vs > div,
  .ac-card .cv-alt .subject {
    padding: 16px;
  }
  .ac-hero .nm {
    font-size: clamp(34px, 5.4vw, 76px);
  }
  .num {
    font-family: var(--mono);
    font-size: 12px;
    line-height: 1.3;
    opacity: 0.7;
  }
  .split {
    position: absolute;
    top: 14px;
    bottom: 14px;
    width: 3px;
    background: var(--signal);
    border-radius: 2px;
  }
  .cv-vs .split {
    left: var(--a);
    transform: translateX(-1.5px);
    transition: left 1s var(--ease);
  }
  :global(.article-card:hover) .cv-vs {
    --a: 56% !important;
    --b: 44% !important;
  }

  /* Cover: edition — big serif figure and a bar stack */
  .cv-ed {
    position: absolute;
    inset: 0;
    padding: 22px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 12px;
  }
  .ed-bottom {
    display: flex;
    flex-direction: column;
    gap: 14px;
    flex: 1;
    justify-content: flex-end;
  }
  .ac-hero .ed-bottom {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
    gap: 40px;
  }
  .big {
    font-family: var(--serif);
    font-weight: 400;
    font-size: clamp(60px, 7vw, 96px);
    line-height: 0.85;
    letter-spacing: -0.04em;
    color: var(--fg);
  }
  .ac-hero .big {
    font-size: clamp(72px, 10vw, 150px);
  }
  .big sup {
    font-family: var(--mono);
    font-weight: 500;
    font-size: 13px;
    letter-spacing: 0;
    vertical-align: top;
    margin-left: 6px;
    color: var(--signal-deep);
  }
  .stack {
    display: flex;
    gap: 3px;
    align-items: flex-end;
    height: 44px;
  }
  .ac-hero .stack {
    flex: 1;
    height: 62%;
    max-width: 62%;
    justify-content: flex-end;
  }
  .ac-hero .stack i {
    max-width: 44px;
  }
  .stack i {
    flex: 1 1 0;
    max-width: 28px;
    background: var(--fg);
    border-radius: 2px 2px 0 0;
    opacity: 0.85;
  }
  .stack i.lead {
    background: var(--signal);
    opacity: 1;
  }

  /* Cover: curve — price line */
  .cv-cu {
    position: absolute;
    inset: 0;
  }
  .cv-cu svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .cv-cu .lab {
    position: absolute;
    left: 22px;
    top: 20px;
    right: 120px;
    z-index: 1;
    font-family: var(--mono);
    font-size: 12px;
    line-height: 1.3;
    color: var(--muted);
  }
  .cv-cu .val {
    position: absolute;
    right: 22px;
    top: 18px;
    z-index: 1;
    font-family: var(--mono);
    font-weight: 500;
    font-size: 30px;
    line-height: 1;
    letter-spacing: -0.06em;
    color: var(--fg);
  }
  .ac-card .cv-cu .lab {
    right: 140px;
  }
  .ac-hero .cv-cu .val {
    font-size: clamp(34px, 4.6vw, 60px);
  }

  /* Cover: alternatives — subject in ink, the alternatives listed on bone */
  .cv-alt {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
  .cv-alt .subject {
    background: var(--fg);
    color: var(--bg);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 22px;
    min-width: 0;
  }
  .alts {
    list-style: none;
    margin: 0;
    padding: 18px 20px 18px 24px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 6px;
    background: var(--bg-sunken);
    min-width: 0;
  }
  .alts li {
    display: flex;
    align-items: baseline;
    gap: 10px;
    border-bottom: 1px solid var(--line);
    padding-bottom: 5px;
    min-width: 0;
  }
  .alts .n {
    font-family: var(--mono);
    font-size: 11px;
    color: var(--muted);
  }
  .alts .an {
    font-size: 14px;
    font-weight: 520;
    letter-spacing: -0.015em;
    color: var(--fg);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ac-hero .alts .an {
    font-size: clamp(15px, 1.6vw, 22px);
  }
  .cv-alt .split {
    left: 50%;
    transform: translateX(-1.5px);
  }
</style>
