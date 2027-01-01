import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	define: {
		// Same year in prerendered HTML and the client bundle, avoiding hydration mismatches.
		__BUILD_YEAR__: JSON.stringify(
			Number(new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'Europe/Berlin' }).format(new Date()))
		)
	}
});
