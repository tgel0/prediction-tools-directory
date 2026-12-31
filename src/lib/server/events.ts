// Directory history events, read from src/lib/data/events/*.json at build time.
// Imported from the prerendered tool load; only each tool's latest few events are serialised into its page.

export type ToolEvent = {
	id: string;
	toolSlug: string;
	type: string;
	field?: string;
	oldValue?: unknown;
	newValue?: unknown;
	summary: string;
	occurredAt: string | null;
	observedAt: string;
	source: string;
	verification: 'manual' | 'automated';
};

export type ActivityItem = {
	id: string;
	date: string;
	dateLabel: string;
	summary: string;
	source: string;
	sourceLabel: string;
	type: string;
};

const modules = import.meta.glob('../data/events/*.json', { eager: true, import: 'default' }) as Record<string, ToolEvent[]>;

let cache: ToolEvent[] | null = null;

export function loadAllEvents(): ToolEvent[] {
	if (cache) return cache;
	const out: ToolEvent[] = [];
	for (const key of Object.keys(modules).sort()) {
		if (!/\/\d{4}-\d{2}-\d{2}\.json$/.test(key)) continue;
		out.push(...modules[key]);
	}
	cache = out;
	return out;
}

const berlinDay = (iso: string) =>
	/^\d{4}-\d{2}-\d{2}$/.test(iso)
		? iso
		: new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));

const LONG = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
const LONG_YEAR = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function eventDay(ev: ToolEvent): string {
	return ev.occurredAt ? ev.occurredAt.slice(0, 10) : berlinDay(ev.observedAt);
}

function sourceLabel(url: string): string {
	try {
		const u = new URL(url);
		const host = u.hostname.replace(/^www\./, '');
		if (host === 'github.com') {
			const m = u.pathname.match(/\/(commit|pull|issues)\/(\w+)/);
			if (m) return m[1] === 'commit' ? 'commit ' + m[2].slice(0, 7) : (m[1] === 'pull' ? 'PR #' : 'issue #') + m[2];
		}
		return host;
	} catch {
		return 'source';
	}
}

/** Latest events for one tool, newest first, with routine re-verifications collapsed to the newest one. */
export function recentActivityFor(slug: string, limit = 5): ActivityItem[] {
	const mine = loadAllEvents()
		.filter((e) => e.toolSlug === slug)
		.sort((a, b) => eventDay(b).localeCompare(eventDay(a)) || b.observedAt.localeCompare(a.observedAt));
	const picked: ToolEvent[] = [];
	let verifiedSeen = false;
	for (const e of mine) {
		if (e.type === 'verified') {
			if (verifiedSeen) continue;
			verifiedSeen = true;
		}
		picked.push(e);
		if (picked.length >= limit) break;
	}
	const thisYear = String(new Date().getFullYear());
	return picked.map((e) => {
		const day = eventDay(e);
		const d = new Date(day + 'T00:00:00Z');
		return {
			id: e.id,
			date: day,
			dateLabel: (day.slice(0, 4) === thisYear ? LONG : LONG_YEAR).format(d),
			summary: e.summary,
			source: e.source,
			sourceLabel: sourceLabel(e.source),
			type: e.type
		};
	});
}
