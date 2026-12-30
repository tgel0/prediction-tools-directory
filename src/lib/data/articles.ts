import toolsData from './tools.json';
import { isToolActive, type Tool } from './schema';
import { comparePairs } from './compare';
import { alternativesPages } from './alternatives';
import { landingPages } from './landing-pages';
import { BEST_OF_EDITION, CUSTOM_INDEX_EDITION } from './best-of';

const tools = toolsData as unknown as Tool[];

/** Tools in the directory whose record lists this venue among its supported markets. */
export const venueToolCount = (venue: string): number =>
	tools.filter((tool) => (tool.supportedMarkets ?? []).includes(venue)).length;

export const platformCount = (): number => tools.filter((tool) => tool.category === 'Platforms').length;

export type ArticleSection = 'compare' | 'learn';

export type ArticleCover =
	| {
			kind: 'vs';
			left: string;
			right: string;
			leftMeta?: string;
			rightMeta?: string;
			/** Explicit metric label for the split visual, e.g. "Tools indexed by venue". */
			metricLabel?: string;
			/** Share of the cover given to the left side, 20–80. */
			split?: number;
	  }
	| {
			kind: 'edition';
			eyebrow: string;
			big: string;
			unit?: string;
			/** Caption explaining what the bars represent, e.g. "Tools by category". */
			barsCaption?: string;
			/** Labeled bars drawn from the dataset where available. */
			bars: { label: string; count?: number; height: number }[];
	  }
	| {
			kind: 'curve';
			label: string;
			value: string;
	  }
	| {
			kind: 'alts';
			subject: string;
			alternatives: string[];
	  }
	| {
			/** Mosaic of platform monograms, one tile per platform in the directory. */
			kind: 'mosaic';
			eyebrow: string;
			big: string;
			unit?: string;
			tiles: { name: string; initial: string; lead?: boolean; dim?: boolean }[];
	  }
	| {
			/** Venues converging on one view: venue rows with how many of the tools list each. */
			kind: 'converge';
			eyebrow: string;
			venues: { name: string; count: number }[];
			moreVenues: number;
			big: string;
			unit: string;
			target: string;
	  };

export type Article = {
	href: string;
	section: ArticleSection;
	/** Short label above the title, e.g. "Comparison" or "Best of · December 2026". */
	kicker: string;
	title: string;
	dek: string;
	cta: string;
	/** Shorter label for the footer columns; defaults to the title. */
	footerLabel?: string;
	cover: ArticleCover;
};

const venueShare = (left: string, right: string): number => {
	const a = venueToolCount(left);
	const b = venueToolCount(right);
	if (a + b === 0) return 50;
	return Math.min(80, Math.max(20, Math.round((a / (a + b)) * 100)));
};

const venueMeta = (venue: string): string => {
	const n = venueToolCount(venue);
	return n === 1 ? '1 tool' : n + ' tools';
};

const SHORT_CATEGORY_LABEL: Record<string, string> = {
	'Data & Analytics': 'Data',
	'Trading Terminals': 'Terminals',
	'AI Agents & Bots': 'Bots',
	Platforms: 'Platforms',
	'News & Signals': 'News',
	'Infrastructure & APIs': 'APIs'
};

/** Category sizes inside one collection, largest first — labeled bars on collection covers. */
const groupBars = (slug: string): { label: string; count: number; height: number }[] => {
	const page = landingPages().find((p) => p.slug === slug);
	if (!page || page.groups.length === 0) return [];
	const sorted = [...page.groups].sort((a, b) => b.tools.length - a.tools.length);
	const max = Math.max(...sorted.map((g) => g.tools.length), 1);
	return sorted.map((g) => ({
		label: SHORT_CATEGORY_LABEL[g.category] ?? g.category,
		count: g.tools.length,
		height: Math.max(12, Math.round((g.tools.length / max) * 100))
	}));
};

const collectionCount = (slug: string): number =>
	landingPages().find((p) => p.slug === slug)?.tools.length ?? 0;

const initialOf = (name: string): string => (name.match(/[A-Za-z0-9]/)?.[0] ?? '?').toUpperCase();

/**
 * Every platform in the directory, as mosaic tiles. Ordered by how many directory tools
 * support the venue behind the platform (largest first), then by name. Polymarket and Kalshi are marked as lead tiles; platforms that are
 * not active are dimmed.
 */
const platformTiles = () => {
	const venueCounts = new Map<string, number>();
	for (const tool of tools) {
		for (const market of tool.supportedMarkets ?? []) {
			venueCounts.set(market, (venueCounts.get(market) ?? 0) + 1);
		}
	}
	return tools
		.filter((tool) => tool.category === 'Platforms')
		.map((tool) => {
			const markets = tool.supportedMarkets ?? [];
			return {
				name: tool.name,
				initial: initialOf(tool.name),
				lead: tool.name === 'Polymarket' || tool.name === 'Kalshi',
				dim: !isToolActive(tool),
				size: Math.max(0, ...markets.map((m) => venueCounts.get(m) ?? 0))
			};
		})
		.sort((a, b) => b.size - a.size || a.name.localeCompare(b.name))
		.map(({ name, initial, lead, dim }) => ({ name, initial, lead, dim }));
};

/** Venues the aggregators on /compare/prediction-market-aggregators list, by how many of them list each. */
const aggregatorVenues = () => {
	const page = landingPages().find((p) => p.slug === 'prediction-market-aggregators');
	const list = page?.tools ?? [];
	const counts = new Map<string, number>();
	for (const tool of list) {
		for (const market of tool.supportedMarkets ?? []) counts.set(market, (counts.get(market) ?? 0) + 1);
	}
	const sorted = [...counts.entries()]
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
		.map(([name, count]) => ({ name, count }));
	return { tools: list.length, venues: sorted };
};

const COLLECTION_COPY: Record<string, { title: string; dek: string; kicker: string }> = {
	'prediction-market-aggregators': {
		title: 'Best prediction market aggregators',
		dek: 'Compare live odds and route trades across Kalshi, Polymarket and other venues from one view.',
		kicker: 'Collection · 2026'
	},
	'polymarket-tools': {
		title: 'Best Polymarket tools',
		dek: 'Analytics, bots, terminals and APIs that work with Polymarket, grouped by category.',
		kicker: 'Collection · By venue'
	},
	'kalshi-tools': {
		title: 'Best Kalshi tools',
		dek: 'Analytics, bots, terminals and APIs that work with Kalshi, grouped by category.',
		kicker: 'Collection · By venue'
	},
	'manifold-tools': {
		title: 'Manifold Markets tools',
		dek: 'Tools in the directory that work with Manifold, grouped by category.',
		kicker: 'Collection · By venue'
	},
	'polymarket-copy-trading-bots': {
		title: 'Polymarket copy-trading bots',
		dek: 'Bots and tools that mirror other Polymarket traders, grouped by category.',
		kicker: 'Collection · By use case'
	},
	'prediction-market-arbitrage-tools': {
		title: 'Prediction market arbitrage tools',
		dek: 'Scanners and tools for price gaps between venues, grouped by category.',
		kicker: 'Collection · By use case'
	},
	'whale-insider-trackers': {
		title: 'Whale and insider trackers',
		dek: 'Tools that follow large wallets and unusual positioning, grouped by category.',
		kicker: 'Collection · By use case'
	},
	'polymarket-api-data-tools': {
		title: 'Polymarket API and data tools',
		dek: 'APIs, SDKs and historical data sources for Polymarket builders, grouped by category.',
		kicker: 'Collection · By use case'
	}
};

const COLLECTION_ORDER = [
	'prediction-market-aggregators',
	'polymarket-tools',
	'kalshi-tools',
	'manifold-tools',
	'polymarket-copy-trading-bots',
	'prediction-market-arbitrage-tools',
	'whale-insider-trackers',
	'polymarket-api-data-tools'
];

const pairArticles = (): Article[] =>
	comparePairs().map((pair) => {
		const { a, b } = pair;
		const href = '/compare/' + pair.slug;
		if (pair.slug === 'polymarket-vs-kalshi') {
			return {
				href,
				section: 'compare',
				kicker: 'Comparison',
				title: 'Polymarket vs Kalshi: fees, access, liquidity and tooling',
				footerLabel: 'Polymarket vs Kalshi',
				dek: 'Regulated exchange or crypto-native order book? A sourced breakdown of both venues.',
				cta: 'Read comparison',
				cover: {
					kind: 'vs',
					left: 'Polymarket',
					right: 'Kalshi',
					leftMeta: venueMeta('Polymarket') + ' indexed',
					rightMeta: venueMeta('Kalshi') + ' indexed',
					metricLabel: 'Tools indexed by venue',
					split: venueShare('Polymarket', 'Kalshi')
				}
			};
		}
		return {
			href,
			section: 'compare',
			kicker: 'Comparison · Directory records',
			footerLabel: a.name + ' vs ' + b.name,
			title: a.name + ' vs ' + b.name + ': pricing, access and market coverage',
			dek:
				'Pricing, access, markets, platforms and eligibility for ' +
				a.name +
				' and ' +
				b.name +
				', side by side from the directory record.',
			cta: 'Read comparison',
			cover: {
				kind: 'vs',
				left: a.name,
				right: b.name,
				leftMeta: a.category,
				rightMeta: b.category,
				split: 50
			}
		};
	});

const alternativesArticles = (): Article[] =>
	alternativesPages().map((page) => {
		const subject = tools.find((tool) => tool.slug === page.subjectSlug);
		const name = subject?.name ?? page.subjectSlug;
		const alts = page.alternatives.map(
			(entry) => tools.find((tool) => tool.slug === entry.slug)?.name ?? entry.slug
		);
		return {
			href: '/compare/' + page.slug,
			section: 'compare',
			kicker: 'Alternatives · Checked ' + page.checked,
			title: page.title,
			dek: page.description,
			cta: 'Read comparison',
			footerLabel: name + ' alternatives',
			cover: { kind: 'alts', subject: name, alternatives: alts }
		};
	});

const editorialCompare = (): Article[] => [
	{
		href: '/compare/prediction-market-platforms',
		section: 'compare',
		kicker: 'Best of · ' + BEST_OF_EDITION,
		title: 'Best prediction market platforms (' + BEST_OF_EDITION + ')',
			footerLabel: 'Best prediction market platforms',
		dek: 'Sourced comparison of leading real-money and play-money prediction market platforms.',
		cta: 'See the comparison',
		cover: {
			kind: 'mosaic',
			eyebrow: 'The ' + BEST_OF_EDITION + ' edition',
			big: String(platformCount()),
			unit: 'platforms',
			// One monogram tile per platform listed in the directory.
			tiles: platformTiles()
		}
	},
	{
		href: '/compare/custom-index-creation-tools',
		section: 'compare',
		kicker: 'Best of · ' + CUSTOM_INDEX_EDITION,
		title: 'Best custom index creation services for prediction markets',
			footerLabel: 'Custom index creation services',
		dek: 'Four routes to a custom prediction-market index, compared on method, API, price and coverage.',
		cta: 'See the comparison',
		cover: {
			kind: 'edition',
			eyebrow: 'Checked ' + CUSTOM_INDEX_EDITION,
			big: '4',
			unit: 'routes',
			barsCaption: 'Routes compared',
			bars: [
				{ label: 'Adjacent', height: 100 },
				{ label: 'Polyvaults', height: 78 },
				{ label: 'EDJE', height: 56 },
				{ label: 'DIY', height: 34 }
			]
		}
	}
];

const collectionArticles = (): Article[] =>
	COLLECTION_ORDER.map((slug) => {
		const copy = COLLECTION_COPY[slug];
		const n = collectionCount(slug);
		return {
			href: '/compare/' + slug,
			section: 'compare' as const,
			kicker: copy.kicker,
			title: copy.title,
			dek: copy.dek,
			footerLabel: slug === 'prediction-market-aggregators' ? 'prediction market aggregators' : copy.title,
			cta: slug === 'prediction-market-aggregators' ? 'Browse prediction market aggregators' : 'Browse collection',
			cover:
				slug === 'prediction-market-aggregators'
					? (() => {
							const { venues } = aggregatorVenues();
							const shown = venues.slice(0, 7);
							return {
								kind: 'converge' as const,
								eyebrow: venues.length + ' venues across ' + n + ' aggregators',
								venues: shown,
								moreVenues: venues.length - shown.length,
								big: String(n),
								unit: 'aggregators',
								target: 'One view'
							};
						})()
					: {
							kind: 'edition' as const,
							eyebrow: n + ' active tools',
							big: String(n),
							unit: 'tools',
							barsCaption: 'Tools by category',
							bars: groupBars(slug)
						}
		};
	});

const learnArticles = (): Article[] => [
	{
		href: '/learn/prediction-markets',
		section: 'learn',
		kicker: 'Learn · Explainer',
		title: 'Are Kalshi and Polymarket legal? How prediction markets work',
			footerLabel: 'Are Kalshi and Polymarket legal?',
		dek: 'The federal status, the state court fights, and how binary event contracts price probability and settle.',
		cta: 'Start learning',
		cover: { kind: 'curve', label: 'Price in ¢ · implied probability', value: '0–100¢' }
	}
];

/** Every editorial page, grouped by the section it belongs to. URLs are unchanged. */
export const articles = (): Article[] => [
	...pairArticles(),
	...alternativesArticles(),
	...editorialCompare(),
	...collectionArticles(),
	...learnArticles()
];

export const articlesIn = (section: ArticleSection): Article[] =>
	articles().filter((article) => article.section === section);

export const articleByHref = (href: string): Article | undefined =>
	articles().find((article) => article.href === href);

/** Other articles in the same section, for the "keep reading" row at the end of an article. */
export const relatedArticles = (href: string, limit = 3): Article[] => {
	const current = articleByHref(href);
	if (!current) return [];
	const same = articlesIn(current.section).filter((article) => article.href !== href);
	if (same.length >= limit) return same.slice(0, limit);
	const others = articles().filter((article) => article.section !== current.section && article.href !== href);
	return [...same, ...others].slice(0, limit);
};
