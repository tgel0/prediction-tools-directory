import toolsData from './tools.json';
import { BUILD_YEAR } from './year';
import type { Tool } from './schema';

const tools = toolsData as unknown as Tool[];

export const toolBySlug = (slug: string): Tool | undefined => tools.find((tool) => tool.slug === slug);

export type AlternativesSource = {
	/** Short link text used in body copy. */
	id: string;
	short: string;
	label: string;
	url: string;
	/** The date we read the source, not the date it was published, unless it states one. */
	date: string;
	note?: string;
};

export type AlternativeEntry = {
	/** Slug of the alternative's directory record; the page renders it from tools.json. */
	slug: string;
	/** Why someone would move from the subject to this tool, in one line. */
	why: string;
	pickIf: string[];
	skipIf: string[];
};

export type AlternativesPage = {
	/** Public slug under /compare/. */
	slug: string;
	/** Slug of the tool the page is about; must exist in tools.json. */
	subjectSlug: string;
	title: string;
	description: string;
	/** Lower-case wording after the subject name in the H1, e.g. "alternatives". */
	headingTail: string;
	intro: string;
	quick: { label: string; body: string }[];
	alternatives: AlternativeEntry[];
	verdict: { lead: string; body: string }[];
	/** Date every fact on the page was checked against its source. */
	checked: string;
	sources: AlternativesSource[];
};

/**
 * Alternatives pages are editorial: they make a recommendation the directory records alone
 * cannot, so they are written by hand and every claim carries a source and a read date.
 * A subject must have a /tool page, because the profile is where the link to this page lives.
 */
const pages: AlternativesPage[] = [
	{
		slug: 'predictengine-alternatives',
		subjectSlug: 'predictengine',
		title: `PredictEngine Alternatives ${BUILD_YEAR}: 4 Tools That Fit Different Jobs`,
		description:
			'PredictEngine hosts no-code bots on Polymarket, Limitless and Predict.fun and charges 2% a trade near 50¢. Four alternatives, compared on fees and venues.',
		headingTail: 'alternatives',
		intro:
			'PredictEngine sells one shape of automation: describe a strategy, and it hosts a bot that trades from a wallet it provisions. The alternatives below are not all the same product. One is the same no-code builder pointed at Kalshi, one takes plain-English rules through a review step, one copies other traders instead of running your logic, and one is source code you run yourself. Every cell is a directory record or a page we read on the date in the sources list.',
		quick: [
			{
				label: 'If Kalshi is in scope',
				body: 'PredictEngine does not cover Kalshi — its docs name Polymarket, Limitless and Predict.fun. TurbineFi runs the same no-code builder shape across Kalshi and Polymarket, though it publishes no price list.'
			},
			{
				label: 'If you have no strategy to automate',
				body: 'CopyTrade mirrors Polymarket wallets instead of asking you to write rules; browsing is free and automated copying sits behind its premium tier.'
			},
			{
				label: 'If you want to own the code',
				body: 'The Kalshi Trading Bot CLI by OctagonAI is open source and free — you pay only the venue’s own fees — and it is Kalshi-only, run from a terminal.'
			}
		],
		alternatives: [
			{
				slug: 'turbinefi',
				why: 'The same no-code bot builder, with Kalshi in scope as well as Polymarket.',
				pickIf: [
					'You want strategy building, backtesting and deployment without code, as on PredictEngine, but need Kalshi.',
					'A free trial matters before you commit: the record lists preview options plus paid plans.'
				],
				skipIf: [
					'You need a published price before signing up — the record carries no price list, only "paid plans".',
					'You want hosting plus a wallet handled for you; TurbineFi is a web builder, and the record does not claim hosted execution.'
				]
			},
			{
				slug: 'bot-for-kalshi',
				why: 'Plain-English Kalshi rules turned into inspectable, review-first workflows.',
				pickIf: [
					'You trade Kalshi only and want to read every rule before a bot acts.',
					'Paper trading before live execution is part of how you want to test.'
				],
				skipIf: [
					'You need Polymarket — this one is Kalshi-only.',
					'You want a cheap entry: the record lists a single $99/month plan with no free trial.'
				]
			},
			{
				slug: 'copytrade',
				why: 'Copy trading rather than strategy building: mirror Polymarket wallets instead of writing rules.',
				pickIf: [
					'You would rather follow proven wallets than encode a strategy.',
					'You want to browse leaderboards and wallet performance before paying for automated copying.'
				],
				skipIf: [
					'You have your own rules to automate — the product is built around other people’s trades.',
					'You need Kalshi; the record covers Polymarket.'
				]
			},
			{
				slug: 'kalshi-trading-bot-cli',
				why: 'Free, open-source, terminal-first: research a market, estimate the probability, trade the edge.',
				pickIf: [
					'You want no subscription at all and are comfortable in a terminal.',
					'You want to read and change the code that trades for you.'
				],
				skipIf: [
					'You want 24/7 hosting — the record lists an API/CLI, not a hosted bot service.',
					'You need Polymarket or a no-code builder; this one is Kalshi-only and code-first.'
				]
			}
		],
		verdict: [
			{
				lead: 'Stay with PredictEngine',
				body: 'if your markets are Polymarket, Limitless or Predict.fun and you want the bot hosted. The free plan runs up to five live bots with no monthly charge, and paper trading comes before going live. The cost is the per-trade fee it states — 2% near 50¢, rising to 15% near 0¢ or $1 — so a high-turnover strategy pays for the hosting many times over.'
			},
			{
				lead: 'Move to TurbineFi',
				body: 'when Kalshi coverage is the blocker, and accept that you will have to ask for a price. Pay for Bot for Kalshi only if review-first Kalshi workflows are worth $99 a month to you. Choose CopyTrade when the honest answer is that you do not have a strategy to automate. Choose the OctagonAI CLI when you want the code and not the subscription.'
			},
			{
				lead: 'What would change this answer',
				body: 'PredictEngine’s own numbers. The homepage pricing block read on 2026-12-05 still shows a free plan, $9/month Starter and $49/month Pro; the site’s own "PredictEngine Is Now Free" post, still live on 2026-12-05, lists $12.99 and $49.99 and says credits and subscriptions were dropped from the core product. Those are the same vendor’s pages disagreeing, so re-check the current plan before budgeting on either figure.'
			}
		],
		checked: '2026-12-05',
		sources: [
			{
				id: 'pe-home',
				short: 'PredictEngine homepage',
				label: 'PredictEngine — homepage (plans, fee formula, venues)',
				url: 'https://www.predictengine.ai/',
				date: '2026-12-05',
				note: 'Re-read 2026-12-05: Free $0 with 5 live bots, Starter $9/month, Pro $49/month, free plan with no card. The fee line read on 2026-12-04 says "2% per trade near 50¢, rising to 15% near 0¢ or $1"; it was not re-quoted on 2026-12-05, so re-check it before modelling costs.'
			},
			{
				id: 'pe-docs',
				short: 'PredictEngine docs',
				label: 'PredictEngine — Documentation (Getting Started)',
				url: 'https://www.predictengine.ai/docs',
				date: '2026-12-04',
				note: 'Names the venues as Polymarket (Polygon), Limitless (Base) and Predict.fun (BNB Chain); signup by email or social login.'
			},
			{
				id: 'pe-free',
				short: 'PredictEngine "now free" post',
				label: 'PredictEngine — "PredictEngine Is Now Free: Trade and Run Bots at No Cost"',
				url: 'https://www.predictengine.ai/blog/predictengine-is-free',
				date: '2026-12-05',
				note: 'Re-read 2026-12-05, still live: the same site quotes Starter $12.99/month and Pro $49.99/month here and says credits and subscriptions were removed from the core product — against $9 and $49 on the homepage.'
			},
			{
				id: 'dir-turbinefi',
				short: 'TurbineFi record',
				label: 'Directory record — TurbineFi',
				url: 'https://www.turbinefi.com',
				date: '2026-12-04',
				note: 'Freemium; Kalshi and Polymarket; no-code builder, AI strategy generation, backtesting, arbitrage and market making.'
			},
			{
				id: 'dir-botforkalshi',
				short: 'Bot for Kalshi record',
				label: 'Directory record — Bot for Kalshi',
				url: 'https://www.botforkalshi.com/',
				date: '2026-12-01',
				note: 'Paid: Complete plan $99/month, no free trial; Kalshi only; plain-English rules, paper trading, Kalshi API execution.'
			},
			{
				id: 'dir-copytrade',
				short: 'CopyTrade record',
				label: 'Directory record — CopyTrade',
				url: 'https://www.copytrade.gg',
				date: '2026-12-03',
				note: 'Freemium: free to browse, premium for automated copy trading; Polymarket only.'
			},
			{
				id: 'dir-kalshi-cli',
				short: 'Kalshi Trading Bot CLI record',
				label: 'Directory record — Kalshi Trading Bot CLI (OctagonAI)',
				url: 'https://github.com/OctagonAI/kalshi-trading-bot-cli',
				date: '2026-12-02',
				note: 'Free and open source; you pay the venue’s own fees; AI research, probability estimate, Kelly sizing and risk gates; Kalshi only.'
			}
		]
	},
	{
		slug: 'predictefy-alternatives',
		subjectSlug: 'predictefy',
		title: `Predictefy Alternatives ${BUILD_YEAR}: Unified APIs, Order-Book Data and Executable Arbitrage`,
		description:
			'Predictefy normalises 16 venues behind one API and gates arbitrage on live depth and fees. Four alternatives, compared on venues, fees and data access.',
		headingTail: 'alternatives',
		intro:
			'Predictefy is a breadth play: sixteen venues behind one schema, plus an arbitrage layer that only calls a gap executable after checking live asks, depth, fees, gas and resolution equivalence. The alternatives split along three lines — a narrower two-venue API, an institutional routing stack, and historical order-book data. None of them is a like-for-like swap, which is the point of the table.',
		quick: [
			{
				label: 'If Polymarket and Kalshi are enough',
				body: 'PolyRouter is a unified API over those two venues only. Its record lists API-based pricing with no published list, so ask before you architect around it.'
			},
			{
				label: 'If you need order-book history',
				body: 'Kalshi Eye sells dated Parquet archives of Kalshi, Polymarket and Limitless books, with an API and MCP — a different product from a live trading API.'
			},
			{
				label: 'If you are a desk, not a developer',
				body: 'Synpath routes and executes across seven venues, self-hosted and non-custodial, with keys issued by application and no public price.'
			}
		],
		alternatives: [
			{
				slug: 'polyrouter',
				why: 'A narrower unified API: Polymarket and Kalshi only, priced per API use.',
				pickIf: [
					'Your universe is the two big venues and you do not want a 16-venue schema to absorb.',
					'You want a data API without a terminal attached to it.'
				],
				skipIf: [
					'You need venue breadth beyond Polymarket and Kalshi.',
					'You need a published price before integrating — the record lists API-based pricing with no amount.'
				]
			},
			{
				slug: 'synpath',
				why: 'Institutional execution: smart order routing, advanced order types and cross-venue risk.',
				pickIf: [
					'You are placing orders rather than reading data, and want routing and risk handled across venues.',
					'You want execution self-hosted and non-custodial, with an open-source SDK.'
				],
				skipIf: [
					'You want to sign up and start today — keys are issued by application.',
					'You need a published price; the record lists custom commercial terms.'
				]
			},
			{
				slug: 'kalshi-eye',
				why: 'Historical order books: daily Parquet files rather than a live feed.',
				pickIf: [
					'You are backtesting and need dated book snapshots you can download and verify.',
					'You want a free tier to browse before paying for full history.'
				],
				skipIf: [
					'You need live execution — this is an archive plus API, not a trading venue.',
					'You need venues beyond Kalshi, Polymarket and Limitless.'
				]
			},
			{
				slug: 'pmxt',
				why: 'Free and open source: "CCXT for prediction markets", self-hosted with a TypeScript SDK and MCP.',
				pickIf: [
					'You want the cross-venue abstraction without a subscription.',
					'You are happy to run and maintain the integration yourself.'
				],
				skipIf: [
					'You need hosted infrastructure, an SLA or support.',
					'You need arbitrage qualification and order-book depth as a product, not a library.'
				]
			}
		],
		verdict: [
			{
				lead: 'Stay with Predictefy',
				body: 'if you need breadth — sixteen venues, one schema — and you want gaps qualified against live depth and fees before you act on them. The free plan (25,000 credits a month, paper trading, no card) is enough to test whether the data is there. Watch the credit weights: executable arbitrage costs 15 credits a call against 1 for metadata, so a quote-heavy strategy burns allowances faster than its request count suggests.'
			},
			{
				lead: 'Narrow the bet',
				body: 'when your universe really is Polymarket and Kalshi: PolyRouter covers exactly that. Choose Synpath if you are routing real order flow for a desk and will accept an application process; choose Kalshi Eye if the job is history rather than live data. PMXT is the zero-cost option, and the one that puts maintenance on you.'
			},
			{
				lead: 'What would change this answer',
				body: 'Predictefy’s own pages disagree on its middle tier. The pricing page read on 2026-12-05 lists Builder at $48.88/month and Pro at $149/month, while its arbitrage page sells "Pro" at $48.88/month. The arbitrage feed is marked not included on Free and Builder, and the price-gap feed is limited to "matched pairs only" on both. Confirm which plan actually carries the feed before you budget on the name.'
			}
		],
		checked: '2026-12-05',
		sources: [
			{
				id: 'pred-pricing',
				short: 'Predictefy pricing',
				label: 'Predictefy — Pricing',
				url: 'https://predictefy.com/en/pricing',
				date: '2026-12-05',
				note: 'Re-read 2026-12-05, unchanged: Free $0 (25,000 credits, 60 req/min), Builder $48.88/month, Pro $149/month, Enterprise custom; arbitrage feed not included on Free and Builder, price-gap feed limited to matched pairs on both.'
			},
			{
				id: 'pred-api',
				short: 'Predictefy API page',
				label: 'Predictefy — The Prediction Market API',
				url: 'https://predictefy.com/en/prediction-market-api',
				date: '2026-12-04',
				note: '108 REST operations across 13 areas and 16 venues; OHLCV back to 2020; execution non-custodial; credit weights 1/5/10/15 by endpoint.'
			},
			{
				id: 'pred-arb',
				short: 'Predictefy arbitrage page',
				label: 'Predictefy — Prediction Market Arbitrage Scanner',
				url: 'https://predictefy.com/en/arbitrage',
				date: '2026-12-05',
				note: 'Re-read 2026-12-05: still calls the $48.88/month plan "Pro" on this page, a name the pricing page uses for $149/month.'
			},
			{
				id: 'dir-polyrouter',
				short: 'PolyRouter record',
				label: 'Directory record — PolyRouter',
				url: 'https://polyrouter.io',
				date: '2026-12-04',
				note: 'Paid: API-based pricing for developers, no published amount; Polymarket and Kalshi; unified API and data standardisation.'
			},
			{
				id: 'dir-synpath',
				short: 'Synpath record',
				label: 'Directory record — Synpath',
				url: 'https://synpath.dev',
				date: '2026-12-01',
				note: 'Custom: API keys by application, demo for trading desks, execution non-custodial and self-hosted, open-source SDK; seven venues.'
			},
			{
				id: 'dir-kalshi-eye',
				short: 'Kalshi Eye record',
				label: 'Directory record — Kalshi Eye',
				url: 'https://kalshieye.com',
				date: '2026-12-01',
				note: 'Freemium: Explorer $0, Research $39.50/month, Full book $74.50/month at founding prices; Kalshi, Polymarket and Limitless; Web, API and MCP.'
			},
			{
				id: 'dir-pmxt',
				short: 'PMXT record',
				label: 'Directory record — PMXT',
				url: 'https://pmxt.dev',
				date: '2026-12-02',
				note: 'Free: open source on GitHub; unified trading API, TypeScript SDK, MCP server; no hosted price list.'
			}
		]
	}
];

export const alternativesPages = (): AlternativesPage[] => pages;

export const alternativesPage = (slug: string): AlternativesPage | undefined =>
	pages.find((page) => page.slug === slug);

/** Alternatives pages about one tool, as { href, label, blurb } links for its profile. */
export const alternativesLinksFor = (
	toolSlug: string
): { href: string; label: string; blurb: string }[] => {
	const tool = toolBySlug(toolSlug);
	if (!tool) return [];

	return pages
		.filter((page) => page.subjectSlug === toolSlug)
		.map((page) => ({
			href: `/compare/${page.slug}`,
			label: `${tool.name} alternatives, compared on fees, venues and data access`,
			blurb: `the ${page.alternatives.length} tools people switch to instead, with a dated source for every claim`
		}));
};

/**
 * Guard used by the build and the data validator: a subject that has no /tool page would
 * leave the page unlinking, and an alternative slug that is missing would render an empty column.
 */
export const alternativesProblems = (): string[] => {
	const problems: string[] = [];

	for (const page of pages) {
		if (!toolBySlug(page.subjectSlug)) {
			problems.push(`${page.slug}: subject "${page.subjectSlug}" is not in tools.json`);
		}
		for (const alternative of page.alternatives) {
			if (!toolBySlug(alternative.slug)) {
				problems.push(`${page.slug}: alternative "${alternative.slug}" is not in tools.json`);
			}
		}
	}

	return problems;
};
