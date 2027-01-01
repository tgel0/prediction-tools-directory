// Determine whether a GitHub number in a commit message refers to an issue or a pull request.
// Direct pushes in this repository use "(#N)" for issue submissions too, so that suffix alone
// cannot distinguish the two. Ask GitHub, and fall back to the commit itself when it is unavailable.

/**
 * @param {string} message
 * @returns {{ number: string, kind: 'pull' | 'issues' | null } | null}
 */
export function parseCommitReference(message) {
	const subject = (message ?? '').split('\n')[0];
	const merge = subject.match(/^Merge pull request #(\d+)\b/);
	if (merge) return { number: merge[1], kind: 'pull' };
	const suffix = subject.match(/\(#(\d+)\)\s*$/);
	if (suffix) return { number: suffix[1], kind: null };

	const numbers = new Set(
		[...(message ?? '').matchAll(/\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?):?\s+#(\d+)\b/gi)].map((m) => m[1])
	);
	if (numbers.size === 1) return { number: [...numbers][0], kind: 'issues' };
	return null;
}

/**
 * @param {{ number: string, kind: 'pull' | 'issues' | null }} reference
 * @param {{ repo: string, repoUrl: string, fallback: string, token?: string, fetchImpl?: typeof fetch }} options
 */
export async function resolveReferenceSource(reference, { repo, repoUrl, fallback, token, fetchImpl = fetch }) {
	if (reference.kind === 'pull') return repoUrl + '/pull/' + reference.number;
	try {
		/** @type {Record<string, string>} */
		const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'predictiontools-event-recorder' };
		if (token) headers.Authorization = 'Bearer ' + token;
		const response = await fetchImpl('https://api.github.com/repos/' + repo + '/issues/' + reference.number, {
			headers,
			signal: AbortSignal.timeout(8000)
		});
		if (!response.ok) throw new Error('HTTP ' + response.status);
		const data = await response.json();
		if (!data || String(data.number) !== reference.number) throw new Error('unexpected response');
		return repoUrl + (data.pull_request ? '/pull/' : '/issues/') + reference.number;
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		const result = reference.kind === 'issues' ? repoUrl + '/issues/' + reference.number : fallback;
		console.warn('Could not look up #' + reference.number + ' on GitHub (' + reason + '); using ' + result);
		return result;
	}
}
