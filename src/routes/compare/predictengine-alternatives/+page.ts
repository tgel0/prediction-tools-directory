import { error } from '@sveltejs/kit';
import { alternativesPage } from '$lib/data/alternatives';
import type { PageLoad } from './$types';

export const prerender = true;

export const load: PageLoad = () => {
	const page = alternativesPage('predictengine-alternatives');
	if (!page) throw error(404, 'Alternatives page not found');
	return { page };
};
