<script lang="ts">
  export let name: string;
  export let category = "";
  export let size: "sm" | "md" | "lg" = "md";

  $: initial = (name || "?").trim().charAt(0).toUpperCase();

  // Deterministic Neutral ground tonal variant by category
  $: tone =
    category === "Platforms"
      ? "ink"
      : category === "Trading Terminals"
        ? "signal-soft"
        : "paper";

  $: sizeClasses =
    size === "sm"
      ? "h-8 w-8 rounded-[8px] text-[19px]"
      : size === "lg"
        ? "h-14 w-14 rounded-[14px] text-[34px]"
        : "h-10 w-10 rounded-[10px] text-[24px]";

  $: toneClasses =
    tone === "ink"
      ? "bg-fg text-bg border-fg"
      : tone === "signal-soft"
        ? "bg-signal-wash text-signal-deep border-signal/25"
        : "bg-bg-sunken text-fg border-line";
</script>

<span
  aria-hidden="true"
  class="inline-grid flex-none place-items-center border font-serif italic font-normal leading-none select-none {sizeClasses} {toneClasses}"
>
  {initial}
</span>
