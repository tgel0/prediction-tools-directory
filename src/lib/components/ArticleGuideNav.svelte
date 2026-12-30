<script context="module" lang="ts">
  export type TocItem = {
    id: string;
    label: string;
    /** Marks key decision jump links such as Eligibility, Liquidity, Settlement. */
    jump?: boolean;
  };

  export type SummaryItem = {
    label: string;
    value: string;
    detail?: string;
  };
</script>

<script lang="ts">
  import { onMount } from "svelte";
  import { formatRelativeDay, formatShortDate } from "$lib/data/dates";

  export let verifiedDate: string;
  export let verifiedNote: string | undefined = undefined;
  export let sections: TocItem[] = [];
  export let summary: SummaryItem[] = [];

  let clientNow: Date | undefined = undefined;
  onMount(() => {
    clientNow = new Date();
  });

  $: jumpLinks = sections.filter((s) => s.jump);
  $: relAge = formatRelativeDay(verifiedDate, clientNow);
  $: formattedDate = formatShortDate(verifiedDate);
</script>

<aside class="guide-nav" aria-label="Article guide and summary">
  <!-- Verification strip + key jump pills -->
  <div class="gn-bar">
    <div class="gn-verified">
      <span class="gn-dot" aria-hidden="true"></span>
      <span>Verified <strong>{formattedDate}</strong></span>
      {#if clientNow && relAge !== formattedDate}
        <span class="gn-sep" aria-hidden="true">·</span>
        <span class="gn-rel">{relAge}</span>
      {/if}
      {#if verifiedNote}
        <span class="gn-sep" aria-hidden="true">·</span>
        <span>{verifiedNote}</span>
      {/if}
    </div>

    {#if jumpLinks.length > 0}
      <div class="gn-jumps" aria-label="Quick jumps">
        <span class="gn-jump-label">Jump to:</span>
        {#each jumpLinks as item}
          <a href="#{item.id}" class="gn-jump-pill">{item.label} ↓</a>
        {/each}
      </div>
    {/if}
  </div>

  <!-- Consistent comparison summary block (only rendered when facts are passed) -->
  {#if summary.length > 0}
    <div class="gn-summary">
      <div class="gn-summary-head">At a glance</div>
      <dl class="gn-summary-grid">
        {#each summary as item}
          <div class="gn-summary-cell">
            <dt>{item.label}</dt>
            <dd class="gn-val">{item.value}</dd>
            {#if item.detail}
              <dd class="gn-det">{item.detail}</dd>
            {/if}
          </div>
        {/each}
      </dl>
    </div>
  {/if}

  <!-- Compact table of contents -->
  {#if sections.length > 0}
    <nav class="gn-toc" aria-label="Table of contents">
      <span class="gn-toc-label">Contents</span>
      <ol class="gn-toc-list">
        {#each sections as item, idx}
          <li>
            <a href="#{item.id}">
              <span class="gn-num">{String(idx + 1).padStart(2, "0")}</span>
              <span>{item.label}</span>
            </a>
          </li>
        {/each}
      </ol>
    </nav>
  {/if}
</aside>

<style>
  .guide-nav {
    margin: 0 0 32px;
    border: 1px solid var(--line);
    border-radius: 14px;
    background: var(--card);
    overflow: hidden;
    font-family: var(--sans);
  }
  .gn-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 16px;
    padding: 12px 18px;
    background: var(--bg-sunken);
    border-bottom: 1px solid var(--line);
  }
  .gn-verified {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    font-family: var(--mono);
    font-size: 12px;
    color: var(--fg-2);
  }
  .gn-verified strong {
    color: var(--fg);
    font-weight: 600;
  }
  .gn-dot {
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: var(--signal);
    flex: none;
  }
  .gn-sep {
    color: var(--line-strong);
  }
  .gn-rel {
    color: var(--muted);
  }
  .gn-jumps {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }
  .gn-jump-label {
    font-family: var(--mono);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
    margin-right: 2px;
  }
  .gn-jump-pill {
    display: inline-flex;
    align-items: center;
    padding: 3px 10px;
    border-radius: 999px;
    border: 1px solid var(--line-strong);
    background: var(--card);
    font-family: var(--mono);
    font-size: 11.5px;
    color: var(--fg) !important;
    text-decoration: none !important;
    transition: border-color 0.15s, color 0.15s;
  }
  .gn-jump-pill:hover {
    border-color: var(--signal);
    color: var(--signal-deep) !important;
  }

  .gn-summary {
    padding: 16px 18px;
    border-bottom: 1px solid var(--line);
  }
  .gn-summary-head {
    font-family: var(--mono);
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
    margin-bottom: 10px;
  }
  .gn-summary-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 12px 18px;
    margin: 0;
  }
  .gn-summary-cell {
    margin: 0;
    padding: 10px 12px;
    border-radius: 10px;
    background: var(--bg);
    border: 1px solid var(--line);
  }
  .gn-summary-cell dt {
    font-family: var(--mono);
    font-size: 10.5px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--muted);
    margin: 0;
  }
  .gn-val {
    margin: 4px 0 0;
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1.35;
    color: var(--fg);
  }
  .gn-det {
    margin: 3px 0 0;
    font-size: 12px;
    line-height: 1.4;
    color: var(--fg-2);
  }

  .gn-toc {
    padding: 14px 18px;
  }
  .gn-toc-label {
    display: block;
    font-family: var(--mono);
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--muted);
    margin-bottom: 8px;
  }
  .gn-toc-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
    gap: 6px 16px;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .gn-toc-list a {
    display: inline-flex;
    align-items: baseline;
    gap: 7px;
    font-size: 13px;
    line-height: 1.35;
    color: var(--fg-2) !important;
    text-decoration: none !important;
  }
  .gn-toc-list a:hover {
    color: var(--signal-deep) !important;
  }
  .gn-num {
    font-family: var(--mono);
    font-size: 11px;
    color: var(--muted);
    flex: none;
  }
</style>
