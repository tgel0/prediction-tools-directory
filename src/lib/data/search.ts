import { getXHandle, isToolActive, type Tool } from './schema';
import { listingScore } from './listing-order';

function escapeRegExp(value: string): string {
	return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchTier(tool: Tool, q: string, qNoAt: string, wordRe: RegExp): number | null {
	const name = tool.name.toLowerCase();
	const slug = tool.slug.toLowerCase();

	// 0: exact product name or slug match
	if (name === q || slug === q) return 0;

	// 1: product name starts with query
	if (name.startsWith(q)) return 1;

	// 2: word-boundary match inside product name
	if (wordRe.test(name)) return 2;

	// 3: substring inside product name
	if (name.includes(q)) return 3;

	// 4: X handle match
	const handle = (getXHandle(tool.xUrl) ?? '').toLowerCase();
	if (handle && qNoAt && (handle === qNoAt || handle.startsWith(qNoAt))) return 4;

	// 5: exact venue or category match
	const markets = (tool.supportedMarkets ?? []).map((m) => m.toLowerCase());
	const category = tool.category.toLowerCase();
	if (markets.includes(q) || category === q || category.startsWith(q)) return 5;

	// 6: tags, venue substring, category substring, handle substring, or description
	const tags = (tool.tags ?? []).map((t) => t.toLowerCase());
	if (
		tags.some((t) => t.includes(q)) ||
		markets.some((m) => m.includes(q)) ||
		category.includes(q) ||
		(handle && qNoAt && handle.includes(qNoAt)) ||
		tool.shortDescription.toLowerCase().includes(q)
	) {
		return 6;
	}

	return null;
}

/**
 * Shared search and ranking used by both the hero instant search and the global
 * command palette (Cmd/Ctrl+K). Exact product name matches always rank first.
 */
export function searchTools<T extends Tool>(tools: T[], rawQuery: string, limit?: number): T[] {
	const q = rawQuery.trim().toLowerCase();
	if (!q) return [];

	const qNoAt = q.startsWith('@') ? q.slice(1) : q;
	const wordRe = new RegExp('(?:^|[\\s\\-_./(])' + escapeRegExp(q));

	const scored: { tool: T; tier: number; activeRank: number; score: number }[] = [];
	for (const tool of tools) {
		const tier = matchTier(tool, q, qNoAt, wordRe);
		if (tier === null) continue;
		scored.push({
			tool,
			tier,
			activeRank: isToolActive(tool) ? 0 : 1,
			score: listingScore(tool)
		});
	}

	scored.sort((a, b) => {
		if (a.tier !== b.tier) return a.tier - b.tier;
		if (a.activeRank !== b.activeRank) return a.activeRank - b.activeRank;
		if (a.tier === 1 && a.tool.name.length !== b.tool.name.length) {
			return a.tool.name.length - b.tool.name.length;
		}
		if (a.score !== b.score) return b.score - a.score;
		return a.tool.name.localeCompare(b.tool.name, 'en', { sensitivity: 'base' });
	});

	const ordered = scored.map((entry) => entry.tool);
	return typeof limit === 'number' ? ordered.slice(0, limit) : ordered;
}
