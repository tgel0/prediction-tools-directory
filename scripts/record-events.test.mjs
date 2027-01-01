// Integration tests for the push-mode event recorder, run with: node --test scripts/record-events.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = 'https://github.com/tgel0/prediction-tools-directory';

function fixture(t) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'record-events-'));
	t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
	fs.mkdirSync(path.join(dir, 'scripts/lib'), { recursive: true });
	for (const f of ['record-events.mjs', 'lib/tool-events.mjs', 'lib/event-source.mjs']) {
		fs.copyFileSync(path.join(repoRoot, 'scripts', f), path.join(dir, 'scripts', f));
	}
	fs.writeFileSync(path.join(dir, 'mock-fetch.mjs'), 
`globalThis.fetch = async (url, options) => {
  const mode = process.env.TEST_FETCH_MODE;
  if (mode === 'offline') throw new Error('offline');
  const n = Number(String(url).split('/').pop());
  if (mode === 'error') return new Response('rate limited', { status: 403 });
  if (n === 105) return Response.json({ number: n, pull_request: { url: 'https://api.github.com/pulls/105' } });
  if (n === 108) return Response.json({ number: n });
  return new Response('not found', { status: 404 });
};` + '\n');
	const env = {
		...process.env,
		GIT_CONFIG_GLOBAL: '/dev/null',
		GIT_CONFIG_NOSYSTEM: '1',
		GIT_AUTHOR_NAME: 'test',
		GIT_AUTHOR_EMAIL: 'test@example.com',
		GIT_COMMITTER_NAME: 'test',
		GIT_COMMITTER_EMAIL: 'test@example.com',
		GITHUB_TOKEN: '',
		GH_TOKEN: '',
		GITHUB_REPOSITORY: 'tgel0/prediction-tools-directory'
	};
	// Git hooks can export repository variables; never let a test touch the parent repository.
	for (const k of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE']) delete env[k];

	let clock = '2026-12-28T10:00:00+01:00';
	const git = (...args) => execFileSync('git', args, {
		cwd: dir,
		encoding: 'utf8',
		env: { ...env, GIT_AUTHOR_DATE: clock, GIT_COMMITTER_DATE: clock },
		stdio: ['ignore', 'pipe', 'pipe']
	}).trim();
	const toolsPath = path.join(dir, 'src/lib/data/tools.json');
	const readTools = () => JSON.parse(fs.readFileSync(toolsPath, 'utf8'));
	const commit = (message, date, change) => {
		clock = date;
		if (change) {
			const tools = fs.existsSync(toolsPath) ? readTools() : [];
			change(tools);
			fs.mkdirSync(path.dirname(toolsPath), { recursive: true });
			fs.writeFileSync(toolsPath, JSON.stringify(tools, null, 2) + '\n');
		} else {
			fs.appendFileSync(path.join(dir, 'notes.txt'), message + '\n');
		}
		git('add', 'src', 'notes.txt');
		git('commit', '--allow-empty', '-m', message);
		return git('rev-parse', 'HEAD');
	};
	fs.writeFileSync(path.join(dir, 'notes.txt'), '');
	git('init', '-b', 'main');
	const base = commit('Initial', clock, (tools) => tools.push({ slug: 'existing', name: 'Existing', status: 'active' }));

	const add = (slug) => (tools) => tools.push({ slug, name: slug, status: 'active', addedDate: '2026-12-29' });
	const branch = (name = 'feature') => git('checkout', '-b', name);
	const merge = (message, date = '2026-12-31T14:29:35+01:00', name = 'feature') => {
		git('checkout', 'main');
		clock = date;
		git('merge', '--no-ff', name, '-m', message);
		return git('rev-parse', 'HEAD');
	};
	const eventsDir = path.join(dir, 'src/lib/data/events');
	const files = () => {
		if (!fs.existsSync(eventsDir)) return {};
		return Object.fromEntries(fs.readdirSync(eventsDir).sort().map((f) => [f, fs.readFileSync(path.join(eventsDir, f), 'utf8')]));
	};
	const events = () => Object.values(files()).flatMap((f) => JSON.parse(f));
	const record = (args = [], mode = '') =>
		execFileSync(process.execPath, ['--import', path.join(dir, 'mock-fetch.mjs'), path.join(dir, 'scripts/record-events.mjs'), ...args], {
			cwd: dir,
			encoding: 'utf8',
			env: { ...env, TEST_FETCH_MODE: mode },
			stdio: ['ignore', 'pipe', 'pipe']
		});
	const push = (before = base, mode = '') => record(['--push', '--before', before, '--head', 'HEAD'], mode);
	return { dir, git, commit, add, branch, merge, push, record, events, files, eventsDir, base };
}

test('regular merge dates events by the merge on main, and replaying records nothing new', (t) => {
	const f = fixture(t);
	f.branch();
	f.commit('Add tool', '2026-12-29T13:43:07-03:00', f.add('weather'));
	const merged = f.merge('Merge pull request #105 from contributor/feature');
	// A later unrelated commit in the same push must not change the date or the source.
	f.commit('Unrelated change (#108)', '2027-01-01T10:00:00+01:00');
	f.push(f.base, 'offline');
	const [e] = f.events();
	assert.equal(f.events().length, 1);
	assert.deepEqual(Object.keys(f.files()), ['2026-12-31.json']);
	assert.equal(e.observedAt, '2026-12-31T14:29:35+01:00');
	assert.equal(e.occurredAt, '2026-12-31');
	assert.equal(e.source, REPO + '/pull/105');
	assert.ok(e.id.endsWith(merged.slice(0, 7)));
	const saved = f.files();
	f.push();
	assert.deepEqual(f.files(), saved);
	f.record();
	assert.deepEqual(f.files(), saved);
});

test('squash merge and direct push use their own commit time', async (t) => {
	await t.test('squash merge', (t) => {
		const f = fixture(t);
		f.branch();
		f.commit('Branch work', '2026-12-29T12:00:00+01:00', f.add('squashed'));
		f.git('checkout', 'main');
		f.commit('Add squashed tool (#105)', '2026-12-30T23:30:00-01:00', f.add('squashed'));
		f.push(f.base);
		const [e] = f.events();
		// 23:30 at -01:00 is 01:30 the next day in Berlin.
		assert.deepEqual(Object.keys(f.files()), ['2026-12-31.json']);
		assert.equal(e.observedAt, '2026-12-30T23:30:00-01:00');
		assert.equal(e.source, REPO + '/pull/105');
	});
	await t.test('direct push', (t) => {
		const f = fixture(t);
		f.commit('Change status', '2026-12-30T10:00:00+01:00', (tools) => { tools[0].status = 'inactive'; });
		const last = f.commit('Fast-forwarded change\n\nNo reference here.', '2026-12-31T10:00:00+01:00', f.add('direct'));
		f.push();
		assert.equal(f.events().length, 2);
		for (const e of f.events()) {
			assert.equal(e.observedAt, '2026-12-31T10:00:00+01:00');
			assert.equal(e.source, REPO + '/commit/' + last);
		}
	});
	await t.test('initial push without a before commit', (t) => {
		const f = fixture(t);
		f.commit('Add direct tool', '2026-12-31T10:00:00+01:00', f.add('direct'));
		f.push('0'.repeat(40));
		assert.equal(f.events()[0].observedAt, '2026-12-31T10:00:00+01:00');
	});
});

test('source links distinguish issues from pull requests', async (t) => {
	const cases = [
		{ message: 'Add Oxbow to Data & Analytics (#108)', mode: '', expected: '/issues/108' },
		{ message: 'Add tool\n\nCloses #108', mode: '', expected: '/issues/108' },
		{ message: 'Add tool\n\nFixes #108', mode: 'offline', expected: '/issues/108' },
		{ message: 'Add tool (#105)\n\nCloses #108', mode: '', expected: '/pull/105' },
		{ message: 'Merge pull request #105 from contributor/feature', mode: 'offline', expected: '/pull/105' },
		{ message: 'Add tool (#108)', mode: 'offline', expected: 'commit' },
		{ message: 'Add tool (#108)', mode: 'error', expected: 'commit' }
	];
	for (const c of cases) {
		await t.test(c.message.replace(/\n/g, ' ') + (c.mode ? ' [' + c.mode + ']' : ''), (t) => {
			const f = fixture(t);
			const sha = f.commit(c.message, '2027-01-01T10:30:28+01:00', f.add('oxbow'));
			f.push(f.base, c.mode);
			assert.equal(f.events()[0].source, c.expected === 'commit' ? REPO + '/commit/' + sha : REPO + c.expected);
		});
	}
});

test('replaying a push does not duplicate events recorded with legacy ids', (t) => {
	const f = fixture(t);
	f.branch();
	const branchCommit = f.commit('Change status', '2026-12-29T12:00:00+01:00', (tools) => { tools[0].status = 'inactive'; });
	f.merge('Merge pull request #105 from contributor/feature');
	f.push();
	// Recreate the old recorder's id and branch timestamp for a corrected or uncorrected event.
	const [e] = f.events();
	fs.rmSync(f.eventsDir, { recursive: true });
	fs.mkdirSync(f.eventsDir);
	const legacy = { ...e, id: '2026-12-29-existing-status_changed-status-' + branchCommit.slice(0, 7) };
	fs.writeFileSync(path.join(f.eventsDir, '2026-12-31.json'), JSON.stringify([legacy], null, 2) + '\n');
	const saved = f.files();
	f.push();
	assert.deepEqual(f.files(), saved);
});

test('explicit source overrides automatic source detection', (t) => {
	const f = fixture(t);
	f.commit('Add tool (#108)', '2027-01-01T10:30:28+01:00', f.add('oxbow'));
	f.record(['--push', '--before', f.base, '--source', 'https://example.com/source'], 'offline');
	assert.equal(f.events()[0].source, 'https://example.com/source');
});
