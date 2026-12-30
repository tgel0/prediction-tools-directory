// Shared logic for turning tools.json diffs into directory history events.
// Used by scripts/backfill-events.mjs (one-off history walk) and scripts/record-events.mjs (ongoing).
import { execFileSync } from 'node:child_process';

export const TOOLS_PATH = 'src/lib/data/tools.json';
export const EVENTS_DIR = 'src/lib/data/events';
export const REPO_URL = 'https://github.com/tgel0/prediction-tools-directory';

export const EVENT_TYPES = [
	'added',
	'removed',
	'status_changed',
	'acquired',
	'renamed',
	'pricing_changed',
	'access_changed',
	'field_changed',
	'verified'
];

/** Fields that only steer presentation or sorting and never describe the tool itself. */
const IGNORED_FIELDS = new Set(['listingTier', 'isPromoted']);

const FIELD_LABELS = {
	shortDescription: 'Short description',
	description: 'Description',
	category: 'Category',
	url: 'Website URL',
	xUrl: 'X profile link',
	xHandle: 'X handle',
	tags: 'Tags',
	blockchain: 'Networks',
	supportedMarkets: 'Supported markets',
	platform: 'Platforms',
	features: 'Features',
	apiAccess: 'API access information',
	eligibility: 'Eligibility information',
	goodFor: 'Good-for notes',
	notGoodFor: 'Keep-in-mind notes',
	links: 'Links',
	websiteName: 'Website name',
	compareWith: 'Comparison links',
	pricingDetails: 'Pricing details',
	addedDate: 'Added date',
	acquiredBy: 'Successor product'
};

export function git(args, opts = {}) {
	return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 30, ...opts });
}

export function readToolsAt(ref) {
	try {
		return JSON.parse(git(['show', `${ref}:${TOOLS_PATH}`], { stdio: ['ignore', 'pipe', 'ignore'] }));
	} catch {
		return null;
	}
}

/** Calendar day (YYYY-MM-DD) of an ISO timestamp in Europe/Berlin, the project's home time zone. */
export function berlinDay(iso) {
	const parts = new Intl.DateTimeFormat('en-CA', {
		timeZone: 'Europe/Berlin',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	}).formatToParts(new Date(iso));
	const get = (t) => parts.find((p) => p.type === t).value;
	return `${get('year')}-${get('month')}-${get('day')}`;
}

const isXProfile = (v) => typeof v === 'string' && /^https?:\/\/(www\.)?(x|twitter)\.com\//i.test(v);
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const isEmpty = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);

function normText(v) {
	return typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : v;
}

/** Status as the site understands it, including the legacy isActive flag used before "status" existed. */
export function effectiveStatus(tool) {
	if (!tool) return undefined;
	if (tool.status) return tool.status;
	if (tool.isActive === false) return 'inactive';
	if (tool.isActive === true) return 'active';
	return undefined;
}

const STATUS_WORDS = {
	active: 'active',
	inactive: 'inactive',
	acquired: 'acquired',
	'shut-down': 'shut down'
};

/**
 * Diff two versions of tools.json and return raw change groups, one per tool.
 * Each group: { slug, kind: 'added' | 'removed' | 'changed', tool, before, changes: [{ field, oldValue, newValue }] }
 */
export function diffTools(before, after) {
	const A = new Map((before ?? []).map((t) => [t.slug ?? t.id, t]));
	const B = new Map((after ?? []).map((t) => [t.slug ?? t.id, t]));
	const groups = [];
	for (const [slug, tool] of B) {
		if (!A.has(slug)) {
			groups.push({ slug, kind: 'added', tool });
			continue;
		}
		const prev = A.get(slug);
		const changes = [];
		for (const field of new Set([...Object.keys(prev), ...Object.keys(tool)])) {
			if (IGNORED_FIELDS.has(field)) continue;
			if (same(prev[field], tool[field])) continue;
			if (typeof prev[field] === 'string' && typeof tool[field] === 'string' && normText(prev[field]) === normText(tool[field])) continue;
			changes.push({ field, oldValue: prev[field], newValue: tool[field] });
		}
		if (changes.length) groups.push({ slug, kind: 'changed', tool, before: prev, changes });
	}
	for (const [slug, tool] of A) {
		if (!B.has(slug)) groups.push({ slug, kind: 'removed', tool });
	}
	return groups;
}

/**
 * For merge commits: keep only changes that neither parent already contains, i.e. conflict
 * resolutions or edits made in the merge itself. Everything else was recorded on the branch commits.
 */
export function diffMerge(parents, merged) {
	const [p1, p2] = parents;
	const out = [];
	const M = new Map(merged.map((t) => [t.slug ?? t.id, t]));
	const P1 = new Map((p1 ?? []).map((t) => [t.slug ?? t.id, t]));
	const P2 = new Map((p2 ?? []).map((t) => [t.slug ?? t.id, t]));
	for (const [slug, tool] of M) {
		const a = P1.get(slug);
		const b = P2.get(slug);
		if (!a && !b) {
			out.push({ slug, kind: 'added', tool });
			continue;
		}
		if (!a || !b) {
			// Added on one side: new only if the merge version differs from the side that had it.
			const src = a ?? b;
			if (same(src, tool)) continue;
			const changes = [];
			for (const field of new Set([...Object.keys(src), ...Object.keys(tool)])) {
				if (IGNORED_FIELDS.has(field)) continue;
				if (!same(src[field], tool[field])) changes.push({ field, oldValue: src[field], newValue: tool[field] });
			}
			if (changes.length) out.push({ slug, kind: 'changed', tool, before: src, changes });
			continue;
		}
		if (same(a, tool) || same(b, tool)) continue;
		const changes = [];
		for (const field of new Set([...Object.keys(a), ...Object.keys(b), ...Object.keys(tool)])) {
			if (IGNORED_FIELDS.has(field)) continue;
			if (same(a[field], tool[field]) || same(b[field], tool[field])) continue;
			changes.push({ field, oldValue: a[field], newValue: tool[field] });
		}
		if (changes.length) out.push({ slug, kind: 'changed', tool, before: a, changes });
	}
	for (const [slug, tool] of P1) {
		// Present in both parents but dropped by the merge: a resolution.
		if (!M.has(slug) && P2.has(slug)) out.push({ slug, kind: 'removed', tool });
	}
	for (const [slug, tool] of P2) {
		if (!M.has(slug) && !P1.has(slug)) out.push({ slug, kind: 'removed', tool });
	}
	// A tool present only in p1 and dropped: the merge took p2's deletion, already recorded on that side.
	return out;
}

function label(field) {
	return FIELD_LABELS[field] ?? field;
}

function joinLabels(fields) {
	const labels = fields.map(label);
	if (labels.length === 1) return labels[0];
	return labels.slice(0, -1).join(', ') + ' and ' + labels[labels.length - 1];
}

/**
 * Turn one tool's change group into events.
 * meta: { commit, observedAt, day, source, verification }
 * opts.bulkIntroduced: Set of fields first introduced for many tools in this commit (schema rollouts).
 */
export function eventsForGroup(group, meta, opts = {}) {
	const base = {
		toolSlug: group.slug,
		occurredAt: null,
		observedAt: meta.observedAt,
		source: meta.source,
		verification: meta.verification ?? 'automated'
	};
	const id = (type, field) => [meta.day, group.slug, type, field, meta.commit?.slice(0, 7)].filter(Boolean).join('-');

	if (group.kind === 'added') {
		const addedDate = typeof group.tool.addedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(group.tool.addedDate) ? group.tool.addedDate : null;
		return [{ id: id('added'), ...base, type: 'added', newValue: group.tool.name, occurredAt: addedDate, summary: 'Added to the directory' }];
	}
	if (group.kind === 'removed') {
		return [{ id: id('removed'), ...base, type: 'removed', oldValue: group.tool.name, summary: 'Removed from the directory' }];
	}

	const events = [];
	const changes = new Map(group.changes.map((c) => [c.field, c]));
	const consumed = new Set();
	const bulk = opts.bulkIntroduced ?? new Set();

	// Status (including the legacy isActive flag).
	const statusTouched = changes.has('status') || changes.has('isActive');
	if (statusTouched) {
		consumed.add('status');
		consumed.add('isActive');
		const oldS = effectiveStatus(group.before);
		const newS = effectiveStatus(group.tool);
		if (oldS !== newS && newS !== undefined) {
			if (newS === 'acquired') {
				consumed.add('acquiredBy');
				const by = group.tool.acquiredBy;
				events.push({
					id: id('acquired'),
					...base,
					type: 'acquired',
					field: 'status',
					...(oldS !== undefined ? { oldValue: oldS } : {}),
					newValue: 'acquired',
					summary: by ? `Marked as acquired (successor: ${by})` : 'Marked as acquired'
				});
			} else if (oldS === undefined && newS === 'active') {
				// Status recorded as active for the first time: schema rollout, nothing changed.
			} else if (oldS === undefined && group.before.isActive === undefined && newS !== 'active') {
				events.push({ id: id('status_changed', 'status'), ...base, type: 'status_changed', field: 'status', newValue: newS, summary: `Marked as ${STATUS_WORDS[newS] ?? newS}` });
			} else {
				events.push({
					id: id('status_changed', 'status'),
					...base,
					type: 'status_changed',
					field: 'status',
					...(oldS !== undefined ? { oldValue: oldS } : {}),
					newValue: newS,
					summary: oldS ? `Status changed from ${STATUS_WORDS[oldS] ?? oldS} to ${STATUS_WORDS[newS] ?? newS}` : `Marked as ${STATUS_WORDS[newS] ?? newS}`
				});
			}
		}
	}
	if (changes.has('acquiredBy') && !consumed.has('acquiredBy')) {
		consumed.add('acquiredBy');
		const c = changes.get('acquiredBy');
		if (!isEmpty(c.newValue)) {
			events.push({ id: id('acquired', 'acquiredBy'), ...base, type: 'acquired', field: 'acquiredBy', ...(isEmpty(c.oldValue) ? {} : { oldValue: c.oldValue }), newValue: c.newValue, summary: `Successor product recorded: ${c.newValue}` });
		} else {
			events.push({ id: id('field_changed', 'acquiredBy'), ...base, type: 'field_changed', field: 'acquiredBy', oldValue: c.oldValue, summary: 'Successor product removed' });
		}
	}

	// Name.
	if (changes.has('name')) {
		consumed.add('name');
		const c = changes.get('name');
		events.push({ id: id('renamed'), ...base, type: 'renamed', field: 'name', oldValue: c.oldValue, newValue: c.newValue, summary: `Renamed from ${c.oldValue} to ${c.newValue}` });
	}

	// Pricing.
	if (changes.has('pricing') || changes.has('pricingDetails')) {
		const pc = changes.get('pricing');
		const dc = changes.get('pricingDetails');
		consumed.add('pricing');
		consumed.add('pricingDetails');
		const pricingIntro = pc && isEmpty(pc.oldValue) && bulk.has('pricing');
		if (!(pricingIntro && !dc)) {
			const fields = [pc && !pricingIntro ? 'pricing' : null, dc ? 'pricingDetails' : null].filter(Boolean);
			if (fields.length) {
				const ev = { id: id('pricing_changed'), ...base, type: 'pricing_changed', field: fields.join('+'), summary: 'Pricing information updated' };
				if (pc && !pricingIntro) {
					if (!isEmpty(pc.oldValue)) ev.oldValue = pc.oldValue;
					if (!isEmpty(pc.newValue)) ev.newValue = pc.newValue;
					if (pc.oldValue && pc.newValue && pc.oldValue !== pc.newValue) ev.summary = `Pricing changed from ${pc.oldValue} to ${pc.newValue}`;
					else if (!pc.oldValue && pc.newValue) ev.summary = `Pricing recorded as ${pc.newValue}`;
				} else if (dc && isEmpty(dc.oldValue)) {
					ev.summary = 'Pricing details added';
				}
				events.push(ev);
			}
		}
	}

	// Access.
	if (changes.has('access')) {
		consumed.add('access');
		const c = changes.get('access');
		if (!(isEmpty(c.oldValue) && bulk.has('access'))) {
			const ev = { id: id('access_changed'), ...base, type: 'access_changed', field: 'access', summary: 'Access updated' };
			if (!isEmpty(c.oldValue)) ev.oldValue = c.oldValue;
			if (!isEmpty(c.newValue)) ev.newValue = c.newValue;
			if (c.oldValue && c.newValue) ev.summary = `Access changed from ${c.oldValue} to ${c.newValue}`;
			events.push(ev);
		}
	}

	// Verification bumps.
	if (changes.has('lastVerified')) {
		consumed.add('lastVerified');
		const c = changes.get('lastVerified');
		if (!isEmpty(c.oldValue) && !isEmpty(c.newValue)) {
			events.push({ id: id('verified'), ...base, type: 'verified', field: 'lastVerified', oldValue: c.oldValue, newValue: c.newValue, summary: 'Listing verified' });
		}
	}

	// addedDate corrections are bookkeeping about the directory, not a change to the tool.
	consumed.add('addedDate');

	// X link consolidation: dropping xHandle (duplicate of xUrl) or an xUrl that only repeated the website.
	if (changes.has('xHandle')) {
		const c = changes.get('xHandle');
		if (isEmpty(c.newValue)) consumed.add('xHandle');
	}
	if (changes.has('xUrl')) {
		const c = changes.get('xUrl');
		const oldNonX = !isEmpty(c.oldValue) && !isXProfile(c.oldValue);
		const newNonX = !isEmpty(c.newValue) && !isXProfile(c.newValue);
		if ((oldNonX || isEmpty(c.oldValue)) && (newNonX || isEmpty(c.newValue)) && (oldNonX || newNonX)) consumed.add('xUrl');
		if (!isEmpty(c.oldValue) && !isXProfile(c.oldValue) && isXProfile(c.newValue)) {
			consumed.add('xUrl');
			events.push({ id: id('field_changed', 'xUrl'), ...base, type: 'field_changed', field: 'xUrl', oldValue: c.oldValue, newValue: c.newValue, summary: 'X profile link added' });
		}
	}

	// Everything else: one field_changed event per field.
	const rest = [...changes.values()].filter((c) => !consumed.has(c.field));
	const descFields = rest.filter((c) => c.field === 'shortDescription' || c.field === 'description');
	if (descFields.length) {
		for (const c of descFields) consumed.add(c.field);
		const intro = descFields.every((c) => isEmpty(c.oldValue));
		const ev = {
			id: id('field_changed', 'description'),
			...base,
			type: 'field_changed',
			field: descFields.map((c) => c.field).join('+'),
			summary: intro ? 'Description added' : 'Description updated'
		};
		if (descFields.length === 1) {
			if (!isEmpty(descFields[0].oldValue)) ev.oldValue = descFields[0].oldValue;
			if (!isEmpty(descFields[0].newValue)) ev.newValue = descFields[0].newValue;
		}
		events.push(ev);
	}
	for (const c of rest) {
		if (consumed.has(c.field)) continue;
		if (isEmpty(c.oldValue) && bulk.has(c.field)) continue;
		const name = label(c.field);
		let summary;
		if (isEmpty(c.oldValue)) summary = `${name} added`;
		else if (isEmpty(c.newValue)) summary = `${name} removed`;
		else summary = `${name} updated`;
		if (c.field === 'category' && !isEmpty(c.oldValue) && !isEmpty(c.newValue)) summary = `Category changed from ${c.oldValue} to ${c.newValue}`;
		const ev = { id: id('field_changed', c.field), ...base, type: 'field_changed', field: c.field, summary };
		if (!isEmpty(c.oldValue)) ev.oldValue = c.oldValue;
		if (!isEmpty(c.newValue)) ev.newValue = c.newValue;
		events.push(ev);
	}
	return events;
}

/**
 * Schema rollout: fields that no tool had before this commit and that this commit introduces
 * for many tools at once. Filling a field that other tools already had is a real change.
 */
export function bulkIntroducedFields(groups, before, threshold = 10) {
	const existedBefore = new Set();
	for (const t of before ?? []) for (const [k, v] of Object.entries(t)) if (!isEmpty(v)) existedBefore.add(k);
	const counts = {};
	for (const g of groups) {
		if (g.kind !== 'changed') continue;
		for (const c of g.changes) if (isEmpty(c.oldValue) && !isEmpty(c.newValue)) counts[c.field] = (counts[c.field] || 0) + 1;
	}
	return new Set(
		Object.entries(counts)
			.filter(([f, n]) => n >= threshold && !existedBefore.has(f))
			.map(([f]) => f)
	);
}

/** Bulk taxonomy reorganisations: category changed on many tools in one commit. */
export function isBulkCategorySweep(groups, threshold = 10) {
	let n = 0;
	for (const g of groups) if (g.kind === 'changed' && g.changes.some((c) => c.field === 'category')) n++;
	return n >= threshold;
}

// ---------------------------------------------------------------------------
// Event store helpers: reading/writing daily files and keeping one "verified" event per tool.
// ---------------------------------------------------------------------------

import fs from 'node:fs';
import path from 'node:path';

export const DAY_FILE_RE = /^\d{4}-\d{2}-\d{2}\.json$/;

/** Stable order within a day: by observedAt, then slug, then type, then id. */
export const compareEvents = (a, b) =>
	a.observedAt.localeCompare(b.observedAt) || a.toolSlug.localeCompare(b.toolSlug) || a.type.localeCompare(b.type) || a.id.localeCompare(b.id);

/** Read every daily events file. Returns Map<day, events[]>. */
export function readEventFiles(dir = EVENTS_DIR) {
	const out = new Map();
	if (!fs.existsSync(dir)) return out;
	for (const f of fs.readdirSync(dir).sort()) {
		if (!DAY_FILE_RE.test(f)) continue;
		out.set(f.slice(0, 10), JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
	}
	return out;
}

/**
 * Write daily files back. Days whose array is empty are removed from disk (no empty files are kept).
 * Only files whose content changed are rewritten. Returns the list of changed file paths.
 */
export function writeEventFiles(byDay, dir = EVENTS_DIR) {
	const changed = [];
	fs.mkdirSync(dir, { recursive: true });
	const onDisk = fs.readdirSync(dir).filter((f) => DAY_FILE_RE.test(f)).map((f) => f.slice(0, 10));
	for (const day of new Set([...byDay.keys(), ...onDisk])) {
		const file = path.join(dir, `${day}.json`);
		const events = byDay.get(day) ?? [];
		if (!events.length) {
			if (fs.existsSync(file)) {
				fs.unlinkSync(file);
				changed.push(file);
			}
			continue;
		}
		const text = JSON.stringify([...events].sort(compareEvents), null, 2) + '\n';
		if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) {
			fs.writeFileSync(file, text);
			changed.push(file);
		}
	}
	return changed;
}

const verifiedTime = (e) => {
	const t = Date.parse(e.observedAt);
	return Number.isNaN(t) ? 0 : t;
};

/** Is verified event `a` later than `b`? Ties fall back to newValue (the lastVerified date), then id. */
export function isLaterVerification(a, b) {
	const ta = verifiedTime(a);
	const tb = verifiedTime(b);
	if (ta !== tb) return ta > tb;
	const na = String(a.newValue ?? '');
	const nb = String(b.newValue ?? '');
	if (na !== nb) return na > nb;
	return a.id > b.id;
}

/**
 * Keep only the latest "verified" event per tool across all days; every other event type is untouched.
 * Mutates and returns the Map. Returns the number of removed events.
 */
export function collapseVerified(byDay) {
	const latest = new Map();
	for (const events of byDay.values()) {
		for (const e of events) {
			if (e.type !== 'verified') continue;
			const prev = latest.get(e.toolSlug);
			if (!prev || isLaterVerification(e, prev)) latest.set(e.toolSlug, e);
		}
	}
	let removed = 0;
	for (const [day, events] of byDay) {
		const kept = events.filter((e) => e.type !== 'verified' || latest.get(e.toolSlug) === e || latest.get(e.toolSlug)?.id === e.id);
		removed += events.length - kept.length;
		byDay.set(day, kept);
	}
	return removed;
}

/** Latest stored "verified" event for a tool, or undefined. */
export function latestVerifiedFor(byDay, slug) {
	let best;
	for (const events of byDay.values()) {
		for (const e of events) {
			if (e.type === 'verified' && e.toolSlug === slug && (!best || isLaterVerification(e, best))) best = e;
		}
	}
	return best;
}
