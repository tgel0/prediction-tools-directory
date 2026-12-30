#!/usr/bin/env node
// One-off backfill: walk the git history of src/lib/data/tools.json and write one events file per day
// to src/lib/data/events/YYYY-MM-DD.json. Safe to re-run: it rewrites only the files it generates
// (events with verification "automated" and a commit source) and keeps any manual events.
//
//   node scripts/backfill-events.mjs [--ref HEAD] [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
import {
	EVENTS_DIR,
	REPO_URL,
	TOOLS_PATH,
	berlinDay,
	diffMerge,
	diffTools,
	bulkIntroducedFields,
	eventsForGroup,
	git,
	isBulkCategorySweep,
	readToolsAt,
	collapseVerified,
	compareEvents,
	readEventFiles,
	writeEventFiles
} from './lib/tool-events.mjs';

const args = process.argv.slice(2);
const ref = args.includes('--ref') ? args[args.indexOf('--ref') + 1] : 'HEAD';
const dryRun = args.includes('--dry-run');

const commits = git(['rev-list', '--topo-order', '--reverse', ref, '--', TOOLS_PATH]).trim().split('\n').filter(Boolean);

const byDay = new Map();
const stats = { commits: commits.length, mergesSkipped: 0, bulkCategorySkipped: 0, bulkIntroduced: {} };
const push = (day, ev) => {
	if (!byDay.has(day)) byDay.set(day, []);
	byDay.get(day).push(ev);
};

for (const commit of commits) {
	const [full, parentsRaw, committerIso] = git(['log', '-1', '--format=%H%x00%P%x00%cI', commit]).trim().split('\0');
	const parents = parentsRaw.split(' ').filter(Boolean);
	const current = readToolsAt(commit);
	if (!current) continue;
	const observedAt = committerIso;
	const day = berlinDay(committerIso);
	const meta = { commit: full, observedAt, day, source: `${REPO_URL}/commit/${full}`, verification: 'automated' };

	let groups;
	if (parents.length === 0) {
		groups = current.map((tool) => ({ slug: tool.slug ?? tool.id, kind: 'added', tool }));
	} else if (parents.length === 1) {
		groups = diffTools(readToolsAt(parents[0]) ?? [], current);
	} else {
		const pts = parents.map((p) => readToolsAt(p));
		if (pts.some((p) => JSON.stringify(p) === JSON.stringify(current))) {
			stats.mergesSkipped++;
			continue;
		}
		groups = diffMerge(pts, current);
	}

	if (isBulkCategorySweep(groups)) {
		stats.bulkCategorySkipped++;
		for (const g of groups) if (g.kind === 'changed') g.changes = g.changes.filter((c) => c.field !== 'category');
		groups = groups.filter((g) => g.kind !== 'changed' || g.changes.length);
	}
	const bulkIntroduced = parents.length ? bulkIntroducedFields(groups, readToolsAt(parents[0])) : new Set();
	for (const f of bulkIntroduced) stats.bulkIntroduced[f] = (stats.bulkIntroduced[f] || 0) + 1;

	for (const g of groups) {
		for (const ev of eventsForGroup(g, meta, { bulkIntroduced })) push(day, ev);
	}
}

// addedDate corrections: if a later commit corrected a tool's addedDate, the "added" event's
// occurredAt follows the corrected value (the correction itself is bookkeeping, not an event).
const corrections = new Map();
for (const events of byDay.values()) {
	for (const ev of events) {
		if (ev.type === 'field_changed' && ev.field === 'addedDate') corrections.set(ev.toolSlug, ev);
	}
}
// Re-scan history for addedDate changes (they are not emitted as events).
{
	const seen = new Map();
	for (const commit of commits) {
		const parents = git(['log', '-1', '--format=%P', commit]).trim().split(' ').filter(Boolean);
		const cur = readToolsAt(commit);
		if (!cur || !parents.length) continue;
		const base = readToolsAt(parents[0]) ?? [];
		const A = new Map(base.map((t) => [t.slug, t]));
		for (const t of cur) {
			const o = A.get(t.slug);
			if (o && o.addedDate && t.addedDate && o.addedDate !== t.addedDate) seen.set(t.slug, t.addedDate);
		}
	}
	let fixed = 0;
	for (const events of byDay.values()) {
		for (const ev of events) {
			if (ev.type === 'added' && seen.has(ev.toolSlug) && ev.occurredAt !== seen.get(ev.toolSlug)) {
				ev.occurredAt = seen.get(ev.toolSlug);
				fixed++;
			}
		}
	}
	stats.addedDateCorrectionsApplied = fixed;
}

// Stable order within a day: by observedAt, then slug, then type.
const order = (a, b) => a.observedAt.localeCompare(b.observedAt) || a.toolSlug.localeCompare(b.toolSlug) || a.type.localeCompare(b.type) || a.id.localeCompare(b.id);

// Keep only the latest "verified" event per tool: routine re-verifications are not kept as a trail.
{
	stats.olderVerifiedEventsDropped = collapseVerified(byDay);
}

// Merge with manual events already on disk, then keep only the latest verification per tool again
// (a manual verification may be newer or older than the generated ones).
const existing = readEventFiles();
const generatedIds = new Set([...byDay.values()].flat().map((e) => e.id));
for (const [day, events] of existing) {
	const manual = events.filter((e) => e.verification === 'manual' && !generatedIds.has(e.id));
	if (manual.length) byDay.set(day, [...(byDay.get(day) ?? []), ...manual]);
}
stats.olderVerifiedEventsDropped += collapseVerified(byDay);

const counts = {};
let total = 0;
const ids = new Set();
for (const [day, events] of [...byDay.entries()].sort()) {
	for (const e of [...events].sort(compareEvents)) {
		if (ids.has(e.id)) throw new Error('duplicate id ' + e.id);
		ids.add(e.id);
		counts[e.type] = (counts[e.type] || 0) + 1;
		total++;
	}
}
// Writes changed files and deletes daily files that end up empty.
const changedFiles = dryRun ? [] : writeEventFiles(byDay);
const days = [...byDay.entries()].filter(([, e]) => e.length).map(([d]) => d).sort();
console.log(JSON.stringify({ ...stats, files: days.length, from: days[0], to: days[days.length - 1], total, counts, changedFiles: changedFiles.length }, null, 2));
