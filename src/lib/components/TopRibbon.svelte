<script lang="ts">
  import toolsData from "$lib/data/tools.json";
  import type { Tool } from "$lib/data/schema";

  const allTools = toolsData as unknown as Tool[];
  const recentTools = [...allTools]
    .sort((a, b) => {
      const d = (b.addedDate ?? "").localeCompare(a.addedDate ?? "");
      if (d !== 0) return d;
      return a.name.localeCompare(b.name);
    })
    .slice(0, 10);
</script>

<div class="ng-ticker-wrap" aria-label="Latest tools added">
  <div class="ng-ticker-track font-mono text-[11.5px] text-fg-2">
    {#each [...recentTools, ...recentTools] as item, idx (item.slug + "-" + idx)}
      <a
        href="/tool/{item.slug}"
        class="inline-flex items-center gap-2.5 whitespace-nowrap border-r border-line px-5 py-1.5 transition-colors hover:text-signal-deep"
      >
        <span class="text-[10px] font-semibold uppercase tracking-wider text-signal">NEW</span>
        <span class="font-medium text-fg">{item.name}</span>
        <span class="text-muted">{item.category}</span>
        {#if item.addedDate}
          <span class="text-faint tnum">{item.addedDate}</span>
        {/if}
      </a>
    {/each}
  </div>
</div>
