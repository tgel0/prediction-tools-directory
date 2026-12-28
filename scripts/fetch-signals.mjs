import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const toolsPath = path.resolve(__dirname, '../src/lib/data/tools.json');
const outPath = path.resolve(__dirname, '../src/lib/data/signals.json');

const BUILDERS_URL = 'https://data-api.polymarket.com/v2/builders/leaderboard?time_period=month&limit=500';
const norm = (s) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

const tools = JSON.parse(fs.readFileSync(toolsPath, 'utf8'));

// Build strict lookup maps only for tools that support Polymarket (avoids false positives on unrelated names)
const toolByNormName = new Map();
const toolBySlug = new Map();
const toolByHandle = new Map();
const toolByDomain = new Map();

for (const t of tools) {
	const supportsPoly = (t.supportedMarkets || []).some((m) => m.toLowerCase().includes('polymarket'));
	if (!supportsPoly) continue;
	toolByNormName.set(norm(t.name), t);
	toolBySlug.set(norm(t.slug), t);
	if (t.xUrl) {
		try {
			const seg = new URL(t.xUrl).pathname.split('/').filter(Boolean)[0];
			if (seg) toolByHandle.set(norm(seg), t);
		} catch {}
	}
	if (t.url) {
		try {
			const host = new URL(t.url).hostname.replace(/^www\./, '');
			toolByDomain.set(norm(host), t);
		} catch {}
	}
}

const res = await fetch(BUILDERS_URL, { headers: { Accept: 'application/json' } });
if (!res.ok) {
	throw new Error(`Polymarket Builders API returned HTTP ${res.status}`);
}
const payload = await res.json();
const builders = Array.isArray(payload) ? payload : (payload.data || []);

const fetchedAt = new Date().toISOString().slice(0, 10);
const polymarketBuilders = {};

for (const b of builders) {
	const rawName = b.builder_name || '';
	const bn = norm(rawName);
	if (!bn || bn.length < 3) continue;
	const hit =
		toolByNormName.get(bn) ||
		toolBySlug.get(bn) ||
		toolByHandle.get(bn) ||
		toolByDomain.get(bn);
	if (!hit) continue;
	// Keep best (lowest) rank if multiple entries ever map to same slug
	if (polymarketBuilders[hit.slug] && polymarketBuilders[hit.slug].rank <= b.rank) continue;
	polymarketBuilders[hit.slug] = {
		rank: Number(b.rank),
		builderName: rawName,
		volumeShares30d: Math.round(Number(b.volume || 0)),
		activeUsers30d: typeof b.active_users === 'number' ? b.active_users : null,
		verified: Boolean(b.verified),
		timePeriod: '30d',
		fetchedAt
	};
}

const output = {
	generatedAt: fetchedAt,
	sources: {
		polymarketBuilders: {
			label: 'Polymarket Builders API (30d)',
			endpoint: BUILDERS_URL,
			fetchedAt,
			matchedCount: Object.keys(polymarketBuilders).length
		}
	},
	polymarketBuilders
};

fs.writeFileSync(outPath, JSON.stringify(output, null, 2) + '\n', 'utf8');
console.log(`Wrote signals.json: ${Object.keys(polymarketBuilders).length} Polymarket Builder matches (${fetchedAt}).`);
