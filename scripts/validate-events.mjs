#!/usr/bin/env node
// Validates src/lib/data/events/*.json (directory history). Runs as part of `npm run validate:data`.
// Also warns (never fails) when tools.json changed in the latest commit without matching events.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { EVENT_TYPES, berlinDay } from './lib/tool-events.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const eventsDir = path.join(root, 'src/lib/data/events');
const toolsPath = path.join(root, 'src/lib/data/tools.json');

const errors = [];
const warnings = [];
const TYPES = new Set(EVENT_TYPES);
const VERIFICATION = new Set(['manual', 'automated']);
const ALLOWED_KEYS = new Set(['id', 'toolSlug', 'type', 'field', 'oldValue', 'newValue', 'summary', 'occurredAt', 'observedAt', 'source', 'verification']);
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function isRealDay(s) {
	if (typeof s !== 'string' || !DAY_RE.test(s)) return false;
	const d = new Date(s + 'T00:00:00Z');
	return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
function isTimestamp(s) {
	if (typeof s !== 'string') return false;
	if (isRealDay(s)) return true;
	return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(s) && isRealDay(s.slice(0, 10)) && !Number.isNaN(Date.parse(s));
}

const tools = JSON.parse(fs.readFileSync(toolsPath, 'utf8'));
const knownSlugs = new Set(tools.map((t) => t.slug));

const files = fs.existsSync(eventsDir) ? fs.readdirSync(eventsDir).sort() : [];
const all = [];
for (const file of files) {
	if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(file) || !isRealDay(file.slice(0, 10))) {
		errors.push(`${file}: file name must be a real date, YYYY-MM-DD.json`);
		continue;
	}
	let data;
	try {
		data = JSON.parse(fs.readFileSync(path.join(eventsDir, file), 'utf8'));
	} catch (e) {
		errors.push(`${file}: invalid JSON (${e.message})`);
		continue;
	}
	if (!Array.isArray(data)) {
		errors.push(`${file}: must contain an array of events`);
		continue;
	}
	data.forEach((ev, i) => all.push({ ev, file, label: `${file}[${i}]` }));
}

// Removed tools: a slug that is gone from tools.json is allowed if its history ends in a "removed" event.
const removedSlugs = new Set(all.filter(({ ev }) => ev?.type === 'removed' && typeof ev.toolSlug === 'string').map(({ ev }) => ev.toolSlug));

const ids = new Map();
for (const { ev, file, label } of all) {
	if (!ev || typeof ev !== 'object' || Array.isArray(ev)) {
		errors.push(`${label}: event must be an object`);
		continue;
	}
	for (const k of Object.keys(ev)) if (!ALLOWED_KEYS.has(k)) errors.push(`${label}: unknown key "${k}"`);
	for (const k of ['id', 'toolSlug', 'type', 'summary', 'observedAt', 'source', 'verification']) {
		if (typeof ev[k] !== 'string' || ev[k].trim() === '') errors.push(`${label}: "${k}" must be a non-empty string`);
	}
	if (typeof ev.id === 'string') {
		if (ids.has(ev.id)) errors.push(`${label}: duplicate id "${ev.id}" (also in ${ids.get(ev.id)})`);
		else ids.set(ev.id, file);
	}
	if (typeof ev.type === 'string' && !TYPES.has(ev.type)) errors.push(`${label}: unknown type "${ev.type}" (allowed: ${[...TYPES].join(', ')})`);
	if (typeof ev.verification === 'string' && !VERIFICATION.has(ev.verification)) errors.push(`${label}: "verification" must be "manual" or "automated"`);
	if (typeof ev.toolSlug === 'string' && !knownSlugs.has(ev.toolSlug) && !removedSlugs.has(ev.toolSlug)) {
		errors.push(`${label}: toolSlug "${ev.toolSlug}" is not in tools.json and has no "removed" event`);
	}
	if (typeof ev.observedAt === 'string') {
		if (!isTimestamp(ev.observedAt)) errors.push(`${label}: "observedAt" must be YYYY-MM-DD or an ISO 8601 timestamp with offset`);
		else {
			const day = isRealDay(ev.observedAt) ? ev.observedAt : berlinDay(ev.observedAt);
			if (day !== file.slice(0, 10)) errors.push(`${label}: observedAt ${ev.observedAt} falls on ${day} (Europe/Berlin), but the file is ${file}`);
		}
	}
	if (ev.occurredAt !== undefined && ev.occurredAt !== null && !isTimestamp(ev.occurredAt)) errors.push(`${label}: "occurredAt" must be null, YYYY-MM-DD or an ISO 8601 timestamp`);
	if (typeof ev.source === 'string' && !/^https?:\/\/\S+$/.test(ev.source)) errors.push(`${label}: "source" must be a URL`);
	if (ev.field !== undefined && (typeof ev.field !== 'string' || !ev.field)) errors.push(`${label}: "field" must be a non-empty string when present`);
}

// Each tool keeps only its latest "verified" event; older verifications are replaced, not accumulated.
{
	const seen = new Map();
	for (const { ev, label } of all) {
		if (ev?.type !== 'verified' || typeof ev.toolSlug !== 'string') continue;
		if (seen.has(ev.toolSlug)) errors.push(`${label}: second "verified" event for "${ev.toolSlug}" (also ${seen.get(ev.toolSlug)}); keep only the latest verification per tool`);
		else seen.set(ev.toolSlug, label);
	}
}

// Warning: tools.json changed in HEAD but no event recorded for the changed tools on that day.
if (!process.argv.includes('--no-git-warning')) {
	try {
		const git = (a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
		const changed = git(['diff', '--name-only', 'HEAD~1', 'HEAD', '--', 'src/lib/data/tools.json']).trim();
		if (changed) {
			const before = JSON.parse(git(['show', 'HEAD~1:src/lib/data/tools.json']));
			const after = JSON.parse(git(['show', 'HEAD:src/lib/data/tools.json']));
			const A = new Map(before.map((t) => [t.slug, t]));
			const B = new Map(after.map((t) => [t.slug, t]));
			const touched = new Set();
			for (const [s, t] of B) if (!A.has(s) || JSON.stringify(A.get(s)) !== JSON.stringify(t)) touched.add(s);
			for (const s of A.keys()) if (!B.has(s)) touched.add(s);
			const day = berlinDay(git(['log', '-1', '--format=%cI']).trim());
			const recorded = new Set(all.filter(({ file }) => file.slice(0, 10) >= day).map(({ ev }) => ev.toolSlug));
			const missing = [...touched].filter((s) => !recorded.has(s));
			if (missing.length) warnings.push(`tools.json changed in HEAD for ${missing.join(', ')} but src/lib/data/events/${day}.json has no events for them. Run "npm run events:record" and commit the events file.`);
		}
	} catch {
		// Shallow clone or no git: skip the warning.
	}
}

if (warnings.length) {
	console.warn('Events warnings:');
	for (const w of warnings) console.warn('- ' + w);
}
if (errors.length) {
	console.error('Events validation errors:');
	for (const e of errors) console.error('- ' + e);
	process.exit(1);
}
console.log(`Validated ${all.length} events in ${files.length} files successfully.`);
