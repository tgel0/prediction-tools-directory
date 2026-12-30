import { error } from '@sveltejs/kit';
import { comparePairs, generatedComparePair } from '$lib/data/compare';
import { landingPage, landingPages } from '$lib/data/landing-pages';
import type { PageLoad, EntryGenerator } from './$types';

// Pair pages the generic template renders, plus the collection pages that moved
// from /compare/<slug> to /compare/<slug>. Hand-written pages live in their own
// route directory and are excluded here, so no path prerenders twice.
export const entries: EntryGenerator = () => [
	...comparePairs()
		.filter((pair) => !pair.bespoke)
		.map((pair) => ({ slug: pair.slug })),
	...landingPages().map((page) => ({ slug: page.slug }))
];

export const load: PageLoad = ({ params }) => {
	const landing = landingPage(params.slug);
	if (landing) {
		return { landing, pair: undefined, relatedPairs: [] };
	}

	const pair = generatedComparePair(params.slug);

	if (!pair) {
		throw error(404, 'Comparison not found');
	}

	// Other comparison pages either side appears on, so the page is not a dead end.
	const relatedPairs = comparePairs().filter(
		(other) =>
			other.slug !== pair.slug &&
			[other.a.slug, other.b.slug].some(
				(slug) => slug === pair.a.slug || slug === pair.b.slug
			)
	);

	return { landing: undefined, pair, relatedPairs };
};
