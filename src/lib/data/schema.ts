export const CATEGORIES = [
	'Platforms',
	'Trading Terminals',
	'AI Agents & Bots',
	'Data & Analytics',
	'News & Signals',
	'Infrastructure & APIs'
] as const;

export const PRICING_OPTIONS = ['Free', 'Freemium', 'Paid', 'Custom'] as const;
export const ACCESS_OPTIONS = ['Public', 'Waitlist', 'Invite-only'] as const;
export const STATUS_OPTIONS = ['active', 'inactive', 'acquired', 'shut-down'] as const;

/** Single source of truth for whether a tool listing is currently active. */
export const isToolActive = (tool: Pick<Tool, 'status' | 'isActive'>): boolean =>
	tool.isActive !== false && (tool.status === undefined || tool.status === 'active');

export const isToolInactive = (tool: Pick<Tool, 'status' | 'isActive'>): boolean =>
	!isToolActive(tool);

export type ToolCategory = (typeof CATEGORIES)[number];
export type PricingOption = (typeof PRICING_OPTIONS)[number];
export type AccessOption = (typeof ACCESS_OPTIONS)[number];
export type StatusOption = (typeof STATUS_OPTIONS)[number];

export type Tool = {
	id: string;
	name: string;
	slug: string;
	shortDescription: string;
	description: string;
	// JSON imports are typed broadly as string; category validity is enforced in validate-tools.mjs.
	category: string;
	url: string;
	xUrl?: string;
	tags: string[];
	isPromoted?: boolean;
	isActive?: boolean;
	pricing?: string;
	access?: string;
	metadata?: Record<string, string>;

	// Extended enrichment fields
	pricingDetails?: string;
	blockchain?: string[];
	supportedMarkets?: string[];
	platform?: string[];
	features?: string[];
	websiteName?: string;
	status?: string;
	acquiredBy?: string;
	addedDate?: string;
	lastVerified?: string;

	// Profile content blocks — rendered only when present
	eligibility?: string;
	apiAccess?: string;
	goodFor?: string[];
	notGoodFor?: string[];

	/**
	 * Extra outbound links rendered under the description, exactly as given.
	 * Unlike the "Visit website" button these are never tagged with utm_source —
	 * use them when an operator asks for a specific, untagged page to be linked
	 * (e.g. a public shadow record that is not the site root).
	 */
	links?: { label: string; url: string }[];

	/**
	 * Slugs of tools this one has a researched comparison page against.
	 * Pairs are mutual (both records list each other) and drive /compare pages,
	 * sitemap entries and the profile cross-links. Researched demand lives in the
	 * card that introduced each pair; never add a slug here without volume evidence.
	 */
	compareWith?: string[];
};

// "&" is dropped rather than kept, so slugs stay URL-safe: "AI Agents & Bots" -> "ai-agents-bots".
// The old "&" URLs are 301-redirected in firebase.json.
export const categoryToSlug = (category: string): string =>
	category
		.toLowerCase()
		.replace(/&/g, ' ')
		.trim()
		.replace(/\s+/g, '-');

export const slugToCategory = (slug: string): ToolCategory | undefined =>
	CATEGORIES.find((category) => categoryToSlug(category) === slug);

export const isXProfileUrl = (url?: string | null): boolean => {
	if (!url) return false;
	try {
		const parsed = new URL(url);
		const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
		if (host !== 'x.com' && host !== 'twitter.com') return false;
		const seg = parsed.pathname.split('/').filter(Boolean)[0];
		if (!seg || ['i', 'intent', 'share', 'search', 'home', 'explore'].includes(seg.toLowerCase())) {
			return false;
		}
		return true;
	} catch {
		return false;
	}
};

/**
 * Returns the X handle without a leading "@" (e.g. "Polymarket"), or null if
 * xUrl is missing or not an X/Twitter profile URL.
 */
export const getXHandle = (xUrl?: string | null): string | null => {
	if (!isXProfileUrl(xUrl)) return null;
	try {
		const parsed = new URL(xUrl!);
		const seg = parsed.pathname.split('/').filter(Boolean)[0];
		if (!seg) return null;
		const cleaned = seg.replace(/^@+/, '').trim();
		return cleaned.length > 0 ? cleaned : null;
	} catch {
		return null;
	}
};
