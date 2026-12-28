<script lang="ts">
  export let size = 28;
</script>

<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 40 40"
  width={size}
  height={size}
  aria-hidden="true"
  class="block flex-none"
>
  <rect width="40" height="40" rx="10" fill="var(--fg)" />
  <rect x="8" y="10" width="13.4" height="20" rx="2.5" fill="var(--bg)" />
  <rect x="24.4" y="10" width="7.6" height="20" rx="2.5" fill="var(--bg)" opacity="0.32" />
  <rect x="21.9" y="6" width="2" height="28" rx="1" fill="var(--signal)" />
</svg>
