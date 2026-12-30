const DAY_MS = 24 * 60 * 60 * 1000;

const SHORT_DATE_FMT = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	year: 'numeric',
	timeZone: 'UTC'
});

const MONTH_DAY_FMT = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	timeZone: 'UTC'
});

function parseIsoDayUtc(iso: string): number | null {
	if (!iso) return null;
	const ms = Date.parse(iso.slice(0, 10) + 'T00:00:00Z');
	return Number.isNaN(ms) ? null : ms;
}

function todayUtcMidnight(now: Date): number {
	return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

/**
 * Human-readable relative date ("today", "yesterday", "3 days ago", "2 weeks ago",
 * or "Dec 15" / "Dec 15, 2026" for older dates). Pass `now` on the client after
 * hydration so a static build never goes stale.
 */
export function formatRelativeDay(iso: string | undefined, now?: Date): string {
	if (!iso) return '—';
	const target = parseIsoDayUtc(iso);
	if (target === null) return iso;

	if (!now) {
		return SHORT_DATE_FMT.format(new Date(target));
	}

	const diffDays = Math.round((todayUtcMidnight(now) - target) / DAY_MS);
	if (diffDays <= 0) return 'today';
	if (diffDays === 1) return 'yesterday';
	if (diffDays < 7) return `${diffDays} days ago`;
	if (diffDays < 14) return '1 week ago';
	if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
	if (diffDays < 365) return MONTH_DAY_FMT.format(new Date(target));
	return SHORT_DATE_FMT.format(new Date(target));
}

export function formatUpdatedLabel(iso: string | undefined, now?: Date): string {
	if (!iso) return 'Updated recently';
	const rel = formatRelativeDay(iso, now);
	if (rel === 'today' || rel === 'yesterday' || rel.endsWith('ago')) {
		return `Updated ${rel}`;
	}
	return `Updated ${rel}`;
}

export function formatShortDate(iso: string | undefined): string {
	if (!iso) return '—';
	const target = parseIsoDayUtc(iso);
	if (target === null) return iso;
	return SHORT_DATE_FMT.format(new Date(target));
}
