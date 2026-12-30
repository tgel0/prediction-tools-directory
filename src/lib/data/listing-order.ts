import signalsData from './signals.json';
import toolsData from './tools.json';
import type { Tool } from './schema';

/**
 * Category listing order.
 *
 * On category pages and in every view of the homepage directory, listings are
 * ordered automatically from objective data the directory already stores. There is no manual tier or override:
 *
 *   1. Promoted tools first (isPromoted), as before.
 *   2. Active tools, highest listing score first.
 *   3. Inactive tools last (status other than "active", or isActive: false).
 *
 * Listing score (0 to 10), one input among several each:
 *   +2    the tool has its own X account (xUrl present)
 *   +2    Polymarket Builder activity in signals.json: +2 for ranks 1-10,
 *         +1.5 for ranks 11-50, +1 for any other ranked builder. A missing
 *         signal adds 0 and never subtracts, so non-Polymarket tools are not
 *         penalised for it.
 *   +0.4  per listed feature, up to 5 features (max +2)
 *   +0.5  per supported market, up to 3 markets (max +1.5)
 *   +1    pricingDetails is present
 *   +0.5  apiAccess is present
 *   +1    lastVerified within 30 days of the newest lastVerified in tools.json,
 *         +0.5 within 90 days, otherwise 0
 *
 * Ties are broken alphabetically by tool name, so the order is deterministic.
 * Nothing about the score is rendered on the page.
 */

type BuilderSignal = { rank?: number };

const builderSignals = (signalsData.polymarketBuilders ?? {}) as Record<string, BuilderSignal>;

const DAY_MS = 24 * 60 * 60 * 1000;

function parseDay(value: string | undefined): number | null {
	if (!value) return null;
	const time = Date.parse(value + 'T00:00:00Z');
	return Number.isNaN(time) ? null : time;
}

// Reference date for freshness: the newest lastVerified in the dataset, so the
// order only changes when the data changes, not with the build date.
const newestVerified = (toolsData as unknown as Tool[]).reduce<number | null>((max, tool) => {
	const time = parseDay(tool.lastVerified);
	if (time === null) return max;
	return max === null || time > max ? time : max;
}, null);

export function isInactiveListing(tool: Tool): boolean {
	return tool.isActive === false || (tool.status !== undefined && tool.status !== 'active');
}

function builderPoints(tool: Tool): number {
	const signal = builderSignals[tool.slug] ?? builderSignals[tool.id];
	if (!signal) return 0;
	const rank = typeof signal.rank === 'number' ? signal.rank : Number.POSITIVE_INFINITY;
	if (rank <= 10) return 2;
	if (rank <= 50) return 1.5;
	return 1;
}

function freshnessPoints(tool: Tool): number {
	const time = parseDay(tool.lastVerified);
	if (time === null || newestVerified === null) return 0;
	const days = (newestVerified - time) / DAY_MS;
	if (days <= 30) return 1;
	if (days <= 90) return 0.5;
	return 0;
}

export function listingScore(tool: Tool): number {
	let score = 0;
	if (tool.xUrl) score += 2;
	score += builderPoints(tool);
	score += Math.min(tool.features?.length ?? 0, 5) * 0.4;
	score += Math.min(tool.supportedMarkets?.length ?? 0, 3) * 0.5;
	if (tool.pricingDetails) score += 1;
	if (tool.apiAccess) score += 0.5;
	score += freshnessPoints(tool);
	// Avoid floating-point noise in comparisons.
	return Math.round(score * 100) / 100;
}

function listingGroup(tool: Tool): number {
	if (isInactiveListing(tool)) return 2;
	if (tool.isPromoted) return 0;
	return 1;
}

export function sortCategoryListings<T extends Tool>(tools: T[]): T[] {
	return [...tools].sort((a, b) => {
		const group = listingGroup(a) - listingGroup(b);
		if (group !== 0) return group;
		const score = listingScore(b) - listingScore(a);
		if (score !== 0) return score;
		return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }) || a.slug.localeCompare(b.slug);
	});
}
