<script lang="ts">
  import { getXHandle, type Tool } from "$lib/data/schema";
  import ToolMark from "./ToolMark.svelte";

  export let tool: Tool;

  $: handle = getXHandle(tool.xUrl);
  $: isInactive = tool.isActive === false || (tool.status && tool.status !== "active");
  $: markets = (tool.supportedMarkets ?? []).slice(0, 3);
  $: extraMarkets = Math.max(0, (tool.supportedMarkets?.length ?? 0) - 3);
</script>

<article
  class="ng-card group relative flex h-full flex-col justify-between p-5 {isInactive ? 'opacity-75' : ''}"
>
  <div>
    <div class="flex items-start justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3">
        <ToolMark name={tool.name} category={tool.category} size="md" />
        <div class="min-w-0">
          <a
            href="/tool/{tool.slug}"
            class="block truncate font-sans text-[16.5px] font-semibold tracking-[-0.025em] text-fg transition-colors group-hover:text-signal-deep after:absolute after:inset-0"
          >
            {tool.name}
          </a>
          {#if handle}
            <div class="mt-0.5 truncate font-mono text-[12px] text-muted">@{handle}</div>
          {/if}
        </div>
      </div>

      <div class="flex flex-none flex-wrap items-center justify-end gap-1.5">
        {#if isInactive}
          <span class="rounded-full border border-no/30 bg-no/10 px-2 py-0.5 font-mono text-[10.5px] uppercase tracking-wider text-no">
            {tool.status ?? "inactive"}
          </span>
        {:else if tool.pricing}
          <span class="rounded-full border border-line bg-bg-sunken px-2 py-0.5 font-mono text-[11px] text-fg-2">
            {tool.pricing}
          </span>
        {/if}
      </div>
    </div>

    <p class="mt-3.5 line-clamp-2 text-[14px] leading-relaxed text-fg-2">
      {tool.shortDescription}
    </p>
  </div>

  <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
    <div class="flex flex-wrap items-center gap-1.5">
      {#if tool.category}
        <span class="rounded border border-line bg-bg px-2 py-0.5 font-mono text-[11px] text-muted">
          {tool.category}
        </span>
      {/if}
      {#each markets as market}
        <span class="rounded bg-bg-sunken px-1.5 py-0.5 font-mono text-[11px] text-fg-2">
          {market}
        </span>
      {/each}
      {#if extraMarkets > 0}
        <span class="font-mono text-[11px] text-muted tnum">+{extraMarkets}</span>
      {/if}
    </div>

    {#if tool.lastVerified}
      <span class="font-mono text-[11px] text-muted tnum" title="Last verified date">
        {tool.lastVerified}
      </span>
    {/if}
  </div>
</article>
