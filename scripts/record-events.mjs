#!/usr/bin/env node
// Record directory history events for changes to src/lib/data/tools.json.
//
// Local use:
//   npm run events:record                 # working tree vs HEAD (or vs HEAD~1 if tools.json is already committed)
//   npm run events:record -- --base main  # working tree vs another ref
//   npm run events:record -- --dry-run    # print the events without writing
//   npm run events:record -- --date 2026-12-30   # override the observed day (default: today, Europe/Berlin)
//
// CI use (the deploy workflow on main runs this on every push):
//   node scripts/record-events.mjs --push --before <sha> [--head HEAD] [--repo owner/name]
//   Diffs tools.json between <sha> (github.event.before) and <head>, records the net change with the
//   committer date of the last first-parent commit on main that changed tools.json as observedAt,
//   and the pull request, issue (or commit) URL as source. Safe to re-run: changes that are already recorded are skipped.
//
// New events are written to src/lib/data/events/<day>.json. Re-running is safe: events whose id
// already exists are skipped. A new "verified" event replaces the tool's previous "verified" event,
// so each tool keeps only its latest verification. Review the summaries before committing; set
// "verification": "manual" and adjust "summary" or "occurredAt" when you checked the change against
// the tool itself.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	EVENTS_DIR,
	REPO_URL,
	TOOLS_PATH,
	berlinDay,
	bulkIntroducedFields,
	collapseVerified,
	diffTools,
	eventsForGroup,
	git,
	isBulkCategorySweep,
	latestVerifiedFor,
	readEventFiles,
	readToolsAt,
	writeEventFiles
} from './lib/tool-events.mjs';
import { parseCommitReference, resolveReferenceSource } from './lib/event-source.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const dryRun = args.includes('--dry-run');
const pushMode = args.includes('--push');

const ZERO_SHA = /^0+$/;

// Current time in Europe/Berlin as an ISO timestamp with its offset.
function berlinTimestamp(d) {
	const parts = Object.fromEntries(
		new Intl.DateTimeFormat('en-CA', {
			timeZone: 'Europe/Berlin',
			year: 'numeric', month: '2-digit', day: '2-digit',
			hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
			timeZoneName: 'longOffset'
		}).formatToParts(d).map((p) => [p.type, p.value])
	);
	const offset = (parts.timeZoneName || 'GMT+00:00').replace('GMT', '') || '+00:00';
	return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${offset}`;
}

const quiet = { stdio: ['ignore', 'pipe', 'ignore'] };
const tryGit = (a) => {
	try {
		return git(a, quiet).trim();
	} catch {
		return null;
	}
};
const commitExists = (sha) => tryGit(['cat-file', '-e', `${sha}^{commit}`]) !== null || tryGit(['rev-parse', '--verify', `${sha}^{commit}`]) !== null;

/** Canonical string for comparing event values regardless of key order. */
function canon(v) {
	if (v === undefined) return 'null';
	if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
	if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
	return JSON.stringify(v);
}
/** What an event says happened, independent of when it was recorded or which commit id it carries. */
const signature = (e) => [e.toolSlug, e.type, e.field ?? '', canon(e.oldValue), canon(e.newValue)].join('|');

/**
 * Work out the changes in a push and the metadata for its events.
 * Returns { before, after, meta, rangeShas, label } or null when there is nothing to diff.
 */
async function planPush() {
	const head = opt('--head') ?? 'HEAD';
	const headSha = tryGit(['rev-parse', `${head}^{commit}`]);
	if (!headSha) {
		console.error(`Could not resolve --head ${head}.`);
		process.exit(1);
	}
	let before = opt('--before') ?? '';
	let note = '';
	if (!before || ZERO_SHA.test(before) || !commitExists(before)) {
		// First push of a branch (zero sha), or a "before" commit that no longer exists (e.g. after a
		// force-push). Fall back to the first parent of the head commit, or to an empty directory.
		const parent = tryGit(['rev-parse', '--verify', `${headSha}^1`]);
		note = `before "${before}" is missing or zero; using ${parent ? 'the first parent ' + parent.slice(0, 7) : 'an empty directory'}`;
		before = parent ?? null;
	} else {
		before = tryGit(['rev-parse', `${before}^{commit}`]);
	}
	if (note) console.log('Note: ' + note);

	const range = before ? tryGit(['rev-list', `${before}..${headSha}`]) : tryGit(['rev-list', headSha]);
	const rangeShas = (range ?? '').split('\n').filter(Boolean);
	// The latest first-parent commit on main that changed tools.json: a merge commit, a squash
	// commit or a direct commit. Contributor commits on merged branches are never used for dating.
	const firstParent = (tryGit(['log', '--first-parent', '--format=%H %P', before ? before + '..' + headSha : headSha]) ?? '')
		.split('\n')
		.filter(Boolean);
	const blob = (sha) => (sha ? tryGit(['ls-tree', sha, '--', TOOLS_PATH]) ?? '' : '');
	let touched = null;
	for (const line of firstParent) {
		const [sha, parent] = line.split(' ');
		if (blob(sha) !== blob(parent)) {
			touched = sha;
			break;
		}
	}
	const refCommit = touched || headSha;
	const committerIso = tryGit(['log', '-1', '--format=%cI', refCommit]);
	const day = berlinDay(committerIso);

	const beforeTools = before ? readToolsAt(before) ?? [] : [];
	const afterTools = readToolsAt(headSha);
	if (!afterTools) {
		console.error(`Could not read ${TOOLS_PATH} at ${headSha}.`);
		process.exit(1);
	}
	// Source: the pull request or issue referenced by the commit on main, otherwise the commit.
	const repo = opt('--repo') ?? process.env.GITHUB_REPOSITORY;
	const repoUrl = repo ? 'https://github.com/' + repo : REPO_URL;
	const apiRepo = repo ?? REPO_URL.replace('https://github.com/', '');
	let source = opt('--source');
	if (!source) {
		const fallback = repoUrl + '/commit/' + refCommit;
		source = fallback;
		const reference = parseCommitReference(tryGit(['log', '-1', '--format=%B', refCommit]) ?? '');
		if (reference && diffTools(beforeTools, afterTools).length) {
			source = await resolveReferenceSource(reference, {
				repo: apiRepo,
				repoUrl,
				fallback,
				token: process.env.GITHUB_TOKEN || process.env.GH_TOKEN
			});
		}
	}

	return {
		beforeTools,
		afterTools,
		rangeShas,
		meta: { commit: refCommit, observedAt: committerIso, day, source, verification: 'automated' },
		beforeSha: before,
		label: `${before ? before.slice(0, 7) : '(empty)'}..${headSha.slice(0, 7)} (${rangeShas.length} commits)`
	};
}

function planLocal() {
	const working = JSON.parse(fs.readFileSync(TOOLS_PATH, 'utf8'));
	let base = opt('--base');
	if (!base) {
		const head = readToolsAt('HEAD');
		base = JSON.stringify(head) !== JSON.stringify(working) ? 'HEAD' : 'HEAD~1';
	}
	const before = readToolsAt(base);
	if (!before) {
		console.error(`Could not read ${TOOLS_PATH} at ${base}. Pass --base <ref>.`);
		process.exit(1);
	}
	const now = new Date();
	const day = opt('--date') ?? berlinDay(now.toISOString());
	if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
		console.error('--date must be YYYY-MM-DD');
		process.exit(1);
	}
	const observedAt = opt('--date') ? day : berlinTimestamp(now);
	// Source: the commit that made the change if tools.json is already committed, otherwise the PR/commit
	// does not exist yet, so point at the tools.json history page; replace it with the PR URL if you like.
	let source = opt('--source');
	let commit;
	if (!source) {
		if (base === 'HEAD~1') {
			commit = git(['rev-parse', 'HEAD']).trim();
			source = `${REPO_URL}/commit/${commit}`;
		} else {
			source = `${REPO_URL}/commits/main/${TOOLS_PATH}`;
		}
	}
	return {
		beforeTools: before,
		afterTools: working,
		rangeShas: [],
		meta: { commit: commit ?? `${base.replace(/[^a-z0-9]/gi, '')}-${day.replace(/-/g, '')}`, observedAt, day, source, verification: 'automated' },
		label: base
	};
}

const plan = pushMode ? await planPush() : planLocal();
const { beforeTools, afterTools, meta } = plan;

let groups = diffTools(beforeTools, afterTools);
if (isBulkCategorySweep(groups)) {
	for (const g of groups) if (g.kind === 'changed') g.changes = g.changes.filter((c) => c.field !== 'category');
	groups = groups.filter((g) => g.kind !== 'changed' || g.changes.length);
}
const bulkIntroduced = bulkIntroducedFields(groups, beforeTools);
const generated = groups.flatMap((g) => eventsForGroup(g, meta, { bulkIntroduced }));
// Added events take their date from the listing's addedDate, which a contributor may have set before
// the pull request was merged. The tool page shows occurredAt, so use the day the listing landed.
if (pushMode) {
	for (const ev of generated) {
		if (ev.type === 'added') ev.occurredAt = meta.day;
	}
}

const byDay = readEventFiles();
const stored = [...byDay.values()].flat();
const storedIds = new Set(stored.map((e) => e.id));
const storedSigs = new Map();
for (const e of stored) {
	const k = signature(e);
	if (!storedSigs.has(k)) storedSigs.set(k, []);
	storedSigs.get(k).push(e);
}
const addedSlugs = new Set(stored.filter((e) => e.type === 'added').map((e) => e.toolSlug));
const rangeShas = plan.rangeShas;
// Event ids stored at the push's "before" commit. Anything else in the tree was committed in this push,
// e.g. by running "npm run events:record" locally and committing the events with the tools.json change.
const idsBefore = new Set();
if (pushMode && plan.beforeSha) {
	const listing = tryGit(['ls-tree', '--name-only', plan.beforeSha, EVENTS_DIR + '/']) ?? '';
	for (const f of listing.split('\n').filter((f) => /\d{4}-\d{2}-\d{2}\.json$/.test(f))) {
		try {
			for (const e of JSON.parse(git(['show', `${plan.beforeSha}:${f}`], quiet))) idsBefore.add(e.id);
		} catch {}
	}
}
const idsBeforeKnown = pushMode && !!plan.beforeSha;

/** Was this stored event recorded for a commit in the push (by its source URL or its id suffix)? */
function fromThisPush(e) {
	if (idsBeforeKnown && !idsBefore.has(e.id)) return true;
	for (const sha of rangeShas) {
		if (typeof e.source === 'string' && e.source.includes(sha)) return true;
		if (typeof e.id === 'string' && e.id.endsWith('-' + sha.slice(0, 7))) return true;
	}
	return false;
}

const fresh = [];
const skipped = [];
for (const ev of generated) {
	if (storedIds.has(ev.id)) {
		skipped.push([ev, 'same id already recorded']);
		continue;
	}
	if (ev.type === 'added' && addedSlugs.has(ev.toolSlug)) {
		skipped.push([ev, 'tool already has an "added" event']);
		continue;
	}
	const same = storedSigs.get(signature(ev)) ?? [];
	if (pushMode) {
		// Already recorded by hand or by "npm run events:record" in a commit of this push.
		const hit = same.find(fromThisPush);
		if (hit) {
			skipped.push([ev, `already recorded as ${hit.id}`]);
			continue;
		}
	} else if (same.some((e) => berlinDay(e.observedAt) === meta.day || e.observedAt === meta.day)) {
		// Same change already recorded on the same day (e.g. committed earlier today).
		skipped.push([ev, 'same change already recorded today']);
		continue;
	}
	if (ev.type === 'verified') {
		const latest = latestVerifiedFor(byDay, ev.toolSlug);
		if (latest && latest.newValue === ev.newValue && !isOlder(latest, ev)) {
			skipped.push([ev, `latest verification (${latest.id}) already stored`]);
			continue;
		}
		if (latest && isOlder(ev, latest)) {
			skipped.push([ev, `a later verification (${latest.id}) is already stored`]);
			continue;
		}
	}
	fresh.push(ev);
}
function isOlder(a, b) {
	return Date.parse(a.observedAt) < Date.parse(b.observedAt);
}

for (const ev of fresh) {
	if (!byDay.has(meta.day)) byDay.set(meta.day, []);
	byDay.get(meta.day).push(ev);
	storedIds.add(ev.id);
}
const collapsed = collapseVerified(byDay);

console.log(`Base: ${plan.label}. ${groups.length} changed tools, ${generated.length} events, ${fresh.length} new, ${skipped.length} already recorded.`);
for (const e of fresh) console.log(`+ ${e.toolSlug}: ${e.summary} [${e.type}] -> ${meta.day}.json`);
for (const [e, why] of skipped) console.log(`= ${e.toolSlug}: ${e.summary} [${e.type}] skipped: ${why}`);
if (collapsed) console.log(`Removed ${collapsed} older "verified" event(s); each tool keeps only its latest verification.`);
if (!dryRun) {
	const changed = writeEventFiles(byDay);
	for (const f of changed) console.log(`Updated ${path.relative(root, f)}`);
	if (!changed.length) console.log('No event files changed.');
}
