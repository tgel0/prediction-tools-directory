import signalsData from './signals.json';
import type { Tool } from './schema';

/**
 * Category listing order.
 *
 * Within a category, listings are ordered so that thin or low-signal tools stay
 * listed but sit at the bottom of the list:
 *
 *   1. Promoted tools first (isPromoted), as before.
 *   2. Active tools, highest listing score first.
 *   3. Active tools with "listingTier": "limited" (manual override).
 *   4. Inactive tools last (status other than "active", or isActive: false).
 *
 * The listing score only uses data the directory already stores:
 *   +2  the tool has its own X account (xUrl on x.com)
 *   +2  the tool has a Polymarket Builder signal in signals.json
 *   +1  per supported market, up to 3
 *   +1  per listed feature, up to 4
 *
 * Ties keep the order of tools.json, so the result is deterministic.
 * Nothing about the score or tier is rendered on the page.
 */

const builderSignals = (signalsData.polymarketBuilders ?? {}) as Record<string, unknown>;

export const LISTING_TIERS = ['limited'] as const;

export function isInactiveListing(tool: Tool): boolean {
	return tool.isActive === false || (tool.status !== undefined && tool.status !== 'active');
}

export function listingScore(tool: Tool): number {
	let score = 0;
	if (tool.xUrl) score += 2;
	if (builderSignals[tool.slug] || builderSignals[tool.id]) score += 2;
	score += Math.min(tool.supportedMarkets?.length ?? 0, 3);
	score += Math.min(tool.features?.length ?? 0, 4);
	return score;
}

function listingGroup(tool: Tool): number {
	if (isInactiveListing(tool)) return 3;
	if (tool.listingTier === 'limited') return 2;
	if (tool.isPromoted) return 0;
	return 1;
}

export function sortCategoryListings<T extends Tool>(tools: T[]): T[] {
	return tools
		.map((tool, index) => ({ tool, index }))
		.sort((a, b) => {
			const group = listingGroup(a.tool) - listingGroup(b.tool);
			if (group !== 0) return group;
			const score = listingScore(b.tool) - listingScore(a.tool);
			if (score !== 0) return score;
			return a.index - b.index;
		})
		.map((entry) => entry.tool);
}
