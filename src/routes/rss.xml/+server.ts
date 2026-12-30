import tools from '$lib/data/tools.json';
import { isToolActive, type Tool } from '$lib/data/schema';

export const prerender = true;

const SITE = 'https://predictiontools.directory';

function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

function toRfc822(isoDate?: string): string {
	if (!isoDate) return new Date().toUTCString();
	const parsed = new Date(isoDate + 'T12:00:00Z');
	return Number.isNaN(parsed.getTime()) ? new Date().toUTCString() : parsed.toUTCString();
}

export async function GET() {
	const allTools = tools as unknown as Tool[];
	const latest = [...allTools]
		.filter((t) => isToolActive(t as unknown as Tool))
		.sort((a, b) => {
			const dateDiff = (b.addedDate ?? '').localeCompare(a.addedDate ?? '');
			if (dateDiff !== 0) return dateDiff;
			return a.name.localeCompare(b.name);
		})
		.slice(0, 40);

	const lastBuildDate = toRfc822(latest[0]?.addedDate);

	const items = latest
		.map((tool) => {
			const link = `${SITE}/tool/${tool.slug}`;
			const markets = (tool.supportedMarkets ?? []).join(', ');
			const metaSuffix = [tool.category, tool.pricing, markets ? `Markets: ${markets}` : '']
				.filter(Boolean)
				.join(' · ');
			const desc = metaSuffix ? `${tool.shortDescription} (${metaSuffix})` : tool.shortDescription;
			return `  <item>
    <title>${escapeXml(tool.name)}</title>
    <link>${escapeXml(link)}</link>
    <guid isPermaLink="true">${escapeXml(link)}</guid>
    <pubDate>${toRfc822(tool.addedDate)}</pubDate>
    <category>${escapeXml(tool.category)}</category>
    <description>${escapeXml(desc)}</description>
  </item>`;
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>predictiontools.directory — New Prediction Market Tools</title>
  <link>${SITE}/</link>
  <atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />
  <description>Newly added and verified prediction market tools, analytics dashboards, trading terminals, bots, and APIs for Polymarket, Kalshi, and more.</description>
  <language>en-us</language>
  <lastBuildDate>${lastBuildDate}</lastBuildDate>
${items}
</channel>
</rss>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}
