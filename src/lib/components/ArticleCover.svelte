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
      {#if cover.metricLabel}
        <span class="vs-metric">{cover.metricLabel}</span>
      {/if}
    </div>
  {:else if cover.kind === "edition"}
    <div class="cv-ed">
      <span class="eyebrow">{cover.eyebrow}</span>
      <div class="ed-bottom">
        <div class="big">{cover.big}{#if cover.unit}<sup>{cover.unit}</sup>{/if}</div>
        <div class="stack-wrap">
          {#if cover.barsCaption}
            <span class="stack-cap">{cover.barsCaption}</span>
          {/if}
          <div class="stack">
            {#each cover.bars as bar, i}
              <span class="bar-col" title="{bar.label}{bar.count !== undefined ? ': ' + bar.count : ''}">
                {#if bar.count !== undefined}
                  <span class="bar-cnt">{bar.count}</span>
                {/if}
                <span class="bar-track">
                  <i style="height:{bar.height}%" class:lead={i === 0}></i>
                </span>
                <span class="bar-lab">{bar.label}</span>
              </span>
            {/each}
          </div>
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
  {:else if cover.kind === "mosaic"}
    <div class="cv-mo">
      <div class="mo-head">
        <span class="eyebrow">{cover.eyebrow}</span>
        <span class="mo-count"><b>{cover.big}</b>{#if cover.unit}<span>{cover.unit}</span>{/if}</span>
      </div>
      <div class="mo-grid">
        {#each cover.tiles as tile}
          <span class="mo-tile" class:lead={tile.lead} class:dim={tile.dim} title={tile.name}>
            <span class="mo-i">{tile.initial}</span>
            <span class="mo-n">{tile.name}</span>
          </span>
        {/each}
      </div>
    </div>
  {:else if cover.kind === "converge"}
    <div class="cv-cg">
      <div class="cg-left">
        <span class="eyebrow">{cover.eyebrow}</span>
        <ul class="cg-list">
          {#each cover.venues as venue}
            <li>
              <span class="cg-name">{venue.name}</span>
              <span class="cg-track"><i style="width:{(venue.count / Math.max(1, cover.venues[0]?.count ?? 1)) * 100}%"></i></span>
              <span class="cg-count">{venue.count}<span class="cg-of">/{cover.big}</span></span>
            </li>
          {/each}
        </ul>
        {#if cover.moreVenues > 0}
          <span class="cg-more">+{cover.moreVenues} more venues</span>
        {/if}
      </div>
      <span class="cg-lines-wrap"><svg class="cg-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {#each cover.venues as _, i}
          {@const y = 18 + (i + 0.5) * (64 / cover.venues.length)}
          <path d="M0 {y} C 55 {y}, 45 50, 100 50" fill="none" stroke="var(--fg)" stroke-width="1" vector-effect="non-scaling-stroke" opacity={0.55 - i * 0.05} />
        {/each}
      </svg><span class="cg-node"></span></span>
      <div class="cg-right">
        <span class="cg-target">{cover.target}</span>
        <span class="cg-big">{cover.big}</span>
        <span class="cg-unit">{cover.unit}</span>
      </div>
    </div>
  {:else if cover.kind === "alts"}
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
  .vs-metric {
    position: absolute;
    left: 50%;
    top: 14px;
    transform: translateX(-50%);
    z-index: 2;
    padding: 3px 10px;
    border-radius: 999px;
    border: 1px solid var(--line-strong);
    background: var(--card);
    color: var(--fg-2);
    font-family: var(--mono);
    font-size: 10.5px;
    letter-spacing: 0.04em;
    white-space: nowrap;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }
  .ac-hero .vs-metric {
    top: 18px;
    font-size: 11.5px;
    padding: 4px 12px;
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
  .stack-wrap {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
  }
  .ac-hero .stack-wrap {
    flex: 1;
    max-width: 64%;
  }
  .stack-cap {
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--muted);
  }
  .stack {
    display: flex;
    gap: 6px;
    align-items: flex-end;
  }
  .bar-col {
    flex: 1 1 0;
    min-width: 0;
    max-width: 64px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
  }
  .bar-cnt {
    font-family: var(--mono);
    font-size: 10px;
    line-height: 1;
    color: var(--fg-2);
  }
  .bar-track {
    width: 100%;
    height: 42px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }
  .ac-hero .bar-track {
    height: 82px;
  }
  .bar-track i {
    display: block;
    width: 100%;
    max-width: 34px;
    background: var(--fg);
    border-radius: 2px 2px 0 0;
    opacity: 0.85;
  }
  .bar-track i.lead {
    background: var(--signal);
    opacity: 1;
  }
  .bar-lab {
    font-family: var(--mono);
    font-size: 9.5px;
    line-height: 1.1;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
  }
  .ac-hero .bar-lab {
    font-size: 11px;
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

  /* Cover: mosaic — one monogram tile per platform in the directory */
  .cv-mo {
    position: absolute;
    inset: 0;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .ac-hero .cv-mo {
    padding: 22px 24px;
    gap: 14px;
  }
  .mo-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
  }
  .mo-count {
    display: inline-flex;
    align-items: baseline;
    gap: 6px;
    font-family: var(--mono);
    font-size: 11px;
    color: var(--signal-deep);
  }
  .mo-count b {
    font-family: var(--serif);
    font-weight: 400;
    font-size: 34px;
    line-height: 0.8;
    letter-spacing: -0.04em;
    color: var(--fg);
  }
  .ac-hero .mo-count b {
    font-size: clamp(44px, 5.6vw, 84px);
  }
  .mo-grid {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(11, minmax(0, 1fr));
    grid-template-rows: repeat(4, minmax(0, 1fr));
    gap: 4px;
  }
  .ac-hero .mo-grid {
    grid-template-columns: repeat(11, minmax(0, 1fr));
    gap: 6px;
  }
  .mo-tile {
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    border: 1px solid var(--fg);
    border-radius: 6px;
    background: var(--fg);
    color: var(--bg);
    overflow: hidden;
    padding: 2px;
  }
  .mo-tile.lead {
    background: var(--signal);
    border-color: var(--signal);
    color: #fff;
  }
  .mo-tile.dim {
    background: transparent;
    border: 1px dashed var(--line-strong);
    color: var(--muted);
  }
  .mo-i {
    font-family: var(--serif);
    font-style: italic;
    font-size: 17px;
    line-height: 1;
  }
  .ac-hero .mo-i {
    font-size: clamp(18px, 2.2vw, 30px);
  }
  .mo-n {
    display: none;
    max-width: 100%;
    font-family: var(--mono);
    font-size: 9px;
    line-height: 1.1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    opacity: 0.75;
  }
  .ac-hero .mo-n {
    display: block;
  }
  @media (max-width: 640px) {
    .ac-hero .mo-grid {
      grid-template-columns: repeat(11, minmax(0, 1fr));
      grid-template-rows: repeat(4, minmax(0, 1fr));
      gap: 3px;
    }
    .ac-hero .mo-n {
      display: none;
    }
    .mo-grid {
      grid-template-columns: repeat(11, minmax(0, 1fr));
      grid-template-rows: repeat(4, minmax(0, 1fr));
      gap: 3px;
    }
  }

  /* Cover: converge — venues flowing into one view */
  .cv-cg {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: minmax(0, 1.25fr) 28px minmax(0, 0.8fr);
  }
  .ac-hero .cv-cg {
    grid-template-columns: minmax(0, 1.1fr) minmax(60px, 0.5fr) minmax(0, 0.7fr);
  }
  .cg-left {
    display: flex;
    flex-direction: column;
    padding: 14px 12px 12px 14px;
    min-width: 0;
    background: var(--bg-sunken);
  }
  .ac-hero .cg-left {
    padding: 22px 20px 18px 24px;
  }
  .cg-list {
    list-style: none;
    margin: 8px 0 0;
    padding: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    min-height: 0;
  }
  .cg-list li {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 34px auto;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .ac-hero .cg-list li {
    grid-template-columns: minmax(90px, 0.9fr) minmax(0, 1.2fr) auto;
    gap: 12px;
  }
  .cg-name {
    font-size: 11.5px;
    font-weight: 520;
    letter-spacing: -0.01em;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--fg);
  }
  .ac-hero .cg-name {
    font-size: clamp(13px, 1.4vw, 18px);
  }
  .cg-track {
    display: block;
    height: 4px;
    border-radius: 2px;
    background: var(--line);
    overflow: hidden;
  }
  .ac-hero .cg-track {
    height: 6px;
  }
  .cg-track i {
    display: block;
    height: 100%;
    background: var(--fg);
    border-radius: 2px;
  }
  .cg-list li:first-child .cg-track i,
  .cg-list li:nth-child(2) .cg-track i {
    background: var(--fg);
  }
  .cg-count {
    font-family: var(--mono);
    font-size: 11px;
    color: var(--fg);
    font-variant-numeric: tabular-nums;
  }
  .cg-of {
    color: var(--muted);
  }
  .cg-more {
    margin-top: 4px;
    font-family: var(--mono);
    font-size: 10.5px;
    color: var(--muted);
  }
  .cg-lines {
    width: 100%;
    height: 100%;
    background: var(--bg-sunken);
  }
  .cg-right {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 14px 12px;
    background: var(--fg);
    color: var(--bg);
    min-width: 0;
  }
  .ac-hero .cg-right {
    padding: 22px 24px;
  }
  .cg-target {
    font-family: var(--mono);
    font-size: 11px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    opacity: 0.75;
  }
  .cg-big {
    font-family: var(--serif);
    font-size: 56px;
    line-height: 0.85;
    letter-spacing: -0.04em;
  }
  .ac-hero .cg-big {
    font-size: clamp(72px, 10vw, 150px);
  }
  .cg-unit {
    font-family: var(--mono);
    font-size: 11px;
    color: var(--signal);
  }
  .cg-node {
    position: absolute;
    top: 50%;
    right: 0;
    width: 10px;
    height: 10px;
    margin-top: -5px;
    margin-right: -5px;
    border-radius: 50%;
    background: var(--signal);
    z-index: 2;
  }
  .cg-lines-wrap {
    position: relative;
    display: block;
    background: var(--bg-sunken);
  }
</style>
