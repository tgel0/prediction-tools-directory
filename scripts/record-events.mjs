#!/usr/bin/env node
// Record directory history events for changes to src/lib/data/tools.json.
//
//   npm run events:record                 # working tree vs HEAD (or vs HEAD~1 if tools.json is already committed)
//   npm run events:record -- --base main  # working tree vs another ref
//   npm run events:record -- --dry-run    # print the events without writing
//   npm run events:record -- --date 2026-12-30   # override the observed day (default: today, Europe/Berlin)
//
// New events are appended to src/lib/data/events/<day>.json. Re-running is safe: events whose id
// already exists are skipped. Review the summaries before committing; set "verification": "manual"
// and adjust "summary" or "occurredAt" when you checked the change against the tool itself.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	EVENTS_DIR,
	REPO_URL,
	TOOLS_PATH,
	berlinDay,
	bulkIntroducedFields,
	diffTools,
	eventsForGroup,
	git,
	isBulkCategorySweep,
	readToolsAt
} from './lib/tool-events.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(root);
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const dryRun = args.includes('--dry-run');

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

let groups = diffTools(before, working);
if (isBulkCategorySweep(groups)) {
	for (const g of groups) if (g.kind === 'changed') g.changes = g.changes.filter((c) => c.field !== 'category');
	groups = groups.filter((g) => g.kind !== 'changed' || g.changes.length);
}
const bulkIntroduced = bulkIntroducedFields(groups, before);
const meta = { commit: commit ?? `${base.replace(/[^a-z0-9]/gi, '')}-${day.replace(/-/g, '')}`, observedAt, day, source, verification: 'automated' };

const events = groups.flatMap((g) => eventsForGroup(g, meta, { bulkIntroduced }));

const file = path.join(EVENTS_DIR, `${day}.json`);
const existing = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
const ids = new Set(existing.map((e) => e.id));
// Also skip if the same commit already produced this event under another id suffix.
const fresh = events.filter((e) => !ids.has(e.id));

console.log(`Base: ${base}. ${groups.length} changed tools, ${events.length} events, ${fresh.length} new.`);
for (const e of fresh) console.log(`- ${e.toolSlug}: ${e.summary} [${e.type}]`);
if (!dryRun && fresh.length) {
	fs.mkdirSync(EVENTS_DIR, { recursive: true });
	fs.writeFileSync(file, JSON.stringify([...existing, ...fresh], null, 2) + '\n');
	console.log(`Wrote ${path.relative(root, file)}`);
}
