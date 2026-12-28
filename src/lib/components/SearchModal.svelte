<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount, tick } from "svelte";
  import toolsData from "$lib/data/tools.json";
  import { getXHandle, type Tool } from "$lib/data/schema";

  export let open = false;

  const allTools = toolsData as unknown as Tool[];
  let query = "";
  let selectedIndex = 0;
  let inputEl: HTMLInputElement | null = null;

  $: normalized = query.trim().toLowerCase();
  $: results = normalized
    ? allTools
        .filter((t) => {
          const handle = getXHandle(t.xUrl) ?? "";
          const haystack = [
            t.name,
            t.shortDescription,
            t.category,
            ...(t.supportedMarkets ?? []),
            ...(t.tags ?? []),
            handle
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(normalized);
        })
        .sort((a, b) => {
          const aName = a.name.toLowerCase().startsWith(normalized) ? 0 : 1;
          const bName = b.name.toLowerCase().startsWith(normalized) ? 0 : 1;
          if (aName !== bName) return aName - bName;
          return (b.addedDate ?? "").localeCompare(a.addedDate ?? "");
        })
        .slice(0, 12)
    : [...allTools]
        .sort((a, b) => (b.addedDate ?? "").localeCompare(a.addedDate ?? ""))
        .slice(0, 8);

  $: if (selectedIndex >= results.length) {
    selectedIndex = Math.max(0, results.length - 1);
  }

  $: if (open) {
    tick().then(() => {
      inputEl?.focus();
    });
  }

  function close() {
    open = false;
    query = "";
    selectedIndex = 0;
  }

  function selectTool(slug: string) {
    close();
    goto(`/tool/${slug}`);
  }

  function handleKeydown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      open = !open;
      return;
    }
    if (
      !open &&
      e.key === "/" &&
      !(e.target instanceof HTMLInputElement) &&
      !(e.target instanceof HTMLTextAreaElement) &&
      !(e.target instanceof HTMLElement && e.target.isContentEditable)
    ) {
      e.preventDefault();
      open = true;
      return;
    }
    if (!open) return;

    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (results.length > 0) selectedIndex = (selectedIndex + 1) % results.length;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (results.length > 0) selectedIndex = (selectedIndex - 1 + results.length) % results.length;
    } else if (e.key === "Enter" && results[selectedIndex]) {
      e.preventDefault();
      selectTool(results[selectedIndex].slug);
    }
  }

  onMount(() => {
    window.addEventListener("keydown", handleKeydown);
    return () => window.removeEventListener("keydown", handleKeydown);
  });
</script>

{#if open}
  <div
    class="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-[2px] px-4 pt-[10vh]"
    role="dialog"
    aria-modal="true"
    tabindex="-1"
    aria-label="Search prediction market tools"
    on:click|self={close}
    on:keydown={(e) => e.key === "Escape" && close()}
  >
    <div
      class="w-full max-w-xl overflow-hidden rounded-2xl border border-line-strong bg-card shadow-2xl"
    >
      <div class="flex items-center gap-3 border-b border-line px-4 py-3">
        <svg class="h-4 w-4 flex-none text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          bind:this={inputEl}
          bind:value={query}
          type="text"
          placeholder="Search {allTools.length} tools by name, venue, category, or @handle…"
          class="w-full bg-transparent text-[15px] text-fg placeholder:text-muted focus:outline-none"
          aria-label="Search tools"
        />
        <button
          type="button"
          on:click={close}
          class="rounded border border-line px-1.5 py-0.5 font-mono text-[11px] text-muted hover:border-line-strong hover:text-fg"
        >
          ESC
        </button>
      </div>

      <div class="max-h-[60vh] overflow-y-auto p-2">
        <div class="px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted">
          {#if normalized}
            {results.length} matching {results.length === 1 ? "tool" : "tools"}
          {:else}
            Recently added
          {/if}
        </div>

        {#if results.length === 0}
          <div class="px-3 py-8 text-center text-sm text-muted">
            No tools matched "{query}". Try "Polymarket", "Kalshi", "arbitrage", or "API".
          </div>
        {:else}
          <ul role="listbox" class="space-y-0.5">
            {#each results as tool, i (tool.slug)}
              {@const handle = getXHandle(tool.xUrl)}
              <li>
                <a
                  href="/tool/{tool.slug}"
                  on:click|preventDefault={() => selectTool(tool.slug)}
                  on:mouseenter={() => (selectedIndex = i)}
                  class="flex items-start justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors {i === selectedIndex
                    ? 'bg-bg-sunken text-fg'
                    : 'text-fg-2 hover:bg-bg-sunken'}"
                >
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-2">
                      <span class="font-medium text-fg">{tool.name}</span>
                      {#if handle}
                        <span class="font-mono text-xs text-muted">@{handle}</span>
                      {/if}
                    </div>
                    <p class="mt-0.5 truncate text-xs text-muted">{tool.shortDescription}</p>
                  </div>
                  <span class="flex-none rounded-full border border-line bg-bg px-2 py-0.5 font-mono text-[11px] text-muted">
                    {tool.category}
                  </span>
                </a>
              </li>
            {/each}
          </ul>
        {/if}
      </div>

      <div class="flex items-center justify-between border-t border-line bg-bg-sunken px-4 py-2 font-mono text-[11px] text-muted">
        <span>↑↓ navigate · ↵ open tool page</span>
        <a href="/submit" on:click={close} class="text-signal-deep hover:underline">
          Missing a tool? Submit →
        </a>
      </div>
    </div>
  </div>
{/if}
