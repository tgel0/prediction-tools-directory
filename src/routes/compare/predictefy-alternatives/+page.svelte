<script lang="ts">
	import type { PageData } from './$types';
	import AlternativesCompare from '$lib/components/AlternativesCompare.svelte';

	export let data: PageData;
</script>

<AlternativesCompare page={data.page} />
