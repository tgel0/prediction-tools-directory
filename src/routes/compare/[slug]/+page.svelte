<script lang="ts">
  import type { PageData } from "./$types";
  import ComparePairPage from "$lib/components/ComparePairPage.svelte";
  import LandingCollection from "$lib/components/LandingCollection.svelte";

  export let data: PageData;
</script>

{#if data.landing}
  <LandingCollection landing={data.landing} />
{:else if data.pair}
  <ComparePairPage {data} />
{/if}
