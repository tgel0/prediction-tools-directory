import { error } from '@sveltejs/kit';
import tools from '$lib/data/tools.json';
import signalsData from '$lib/data/signals.json';
import { compareLinksFor } from '$lib/data/compare';
import { alternativesLinksFor } from '$lib/data/alternatives';
import { landingLinksFor, landingPages } from '$lib/data/landing-pages';
import { isToolActive, type Tool } from '$lib/data/schema';
import type { PageServerLoad, EntryGenerator } from './$types';
import { recentActivityFor } from '$lib/server/events';

export type BuilderSignal = {
    rank: number;
    builderName: string;
    volumeShares30d: number;
    activeUsers30d: number | null;
    verified: boolean;
    timePeriod: string;
    fetchedAt: string;
};

const allTools = tools as unknown as Tool[];
const builderSignals = (signalsData.polymarketBuilders ?? {}) as Record<string, BuilderSignal>;

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const trimPunct = (s: string) => clean(s).replace(/[\s.,;:!?—–-]+$/, '');
const brandKey = (s: string) => clean(s).toLowerCase().replace(/[._-]+/g, ' ');
const truncateAtWord = (s: string, max: number) => {
    if (s.length <= max) return s;
    const cut = s.slice(0, max);
    const at = cut.lastIndexOf(' ');
    return trimPunct(at > 20 ? cut.slice(0, at) : cut) + '…';
};

const taglineFrom = (s: string) => {
    const firstSentence = trimPunct(clean(s).split(/[.!?](\s|$)/)[0]);
    if (firstSentence.length <= 85) return firstSentence;
    const parts: string[] = [];
    const boundary = /,\s*|:\s*|;\s*|\s+(?:with|and|for|on|that|which)\s+/g;
    let m: RegExpExecArray | null;
    while ((m = boundary.exec(firstSentence)) !== null) {
        parts.push(trimPunct(firstSentence.slice(0, m.index)));
    }
    const fitting = parts.filter((p) => p.length >= 24 && p.length <= 60);
    if (fitting.length) return fitting[fitting.length - 1];
    return truncateAtWord(firstSentence, 60);
};

function seoFor(tool: { name: string; shortDescription: string; description: string }) {
    const name = clean(tool.name);
    const tagline = taglineFrom(tool.shortDescription || tool.description);
    const description = clean(tool.description);
    const withName = `${name} — ${description}`;
    const key = brandKey(name);
    const brandPattern = new RegExp(
        `(^|[^a-z0-9])${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`
    );
    const names = (text: string) => brandPattern.test(brandKey(text));

    const firstHundredWords = description.split(' ').slice(0, 100).join(' ');
    const intro = names(firstHundredWords) ? description : withName;

    const shortened = truncateAtWord(description, 155);
    const seoDescription = names(shortened) ? shortened : truncateAtWord(withName, 155);

    return {
        seoTitle: `${name} — ${tagline} | predictiontools.directory`,
        seoDescription,
        intro
    };
}

function findSimilarTools(tool: Tool): Tool[] {
    const markets = new Set(tool.supportedMarkets ?? []);
    const tags = new Set((tool.tags ?? []).map((t) => t.toLowerCase()));

    return allTools
        .filter((candidate) => candidate.id !== tool.id && isToolActive(candidate))
        .map((candidate) => {
            let score = 0;
            if (candidate.category === tool.category) score += 5;
            for (const m of candidate.supportedMarkets ?? []) {
                if (markets.has(m)) score += 2;
            }
            for (const tag of candidate.tags ?? []) {
                if (tags.has(tag.toLowerCase())) score += 1;
            }
            return { candidate, score };
        })
        .sort((a, b) => b.score - a.score || (b.candidate.addedDate ?? '').localeCompare(a.candidate.addedDate ?? ''))
        .slice(0, 4)
        .map((entry) => entry.candidate);
}

function fallbackBestLinks(tool: Tool): { href: string; label: string }[] {
    const direct = landingLinksFor(tool.slug);
    if (direct.length > 0) return direct;

    const pages = landingPages();
    const out: { href: string; label: string }[] = [];
    const markets = tool.supportedMarkets ?? [];
    for (const p of pages) {
        if (p.config.kind === 'market' && markets.includes(p.config.market)) {
            out.push({ href: '/compare/' + p.slug, label: p.title });
        }
    }
    if (tool.category === 'Platforms') {
        out.push({ href: '/compare/prediction-market-platforms', label: 'Best Prediction Market Platforms' });
    }
    if (out.length === 0) {
        out.push({ href: '/compare/prediction-market-aggregators', label: 'Prediction Market Aggregators' });
        out.push({ href: '/compare/polymarket-tools', label: 'Polymarket Tools' });
    }
    return out;
}

export const load: PageServerLoad = ({ params }) => {
    const tool = allTools.find((t) => t.slug === params.slug);

    if (!tool) {
        throw error(404, 'Tool not found');
    }

    const refDate = signalsData.generatedAt || '2026-12-28';
    const verifiedDate = tool.lastVerified || tool.addedDate || refDate;
    const daysSinceVerified = Math.max(
        0,
        Math.round((new Date(refDate + 'T00:00:00Z').getTime() - new Date(verifiedDate + 'T00:00:00Z').getTime()) / (1000 * 60 * 60 * 24))
    );

    let isGithubRepo = false;
    try {
        const host = new URL(tool.url).hostname.replace(/^www\./, '').toLowerCase();
        isGithubRepo = host === 'github.com';
    } catch {}

    const successorTool = tool.acquiredBy
        ? allTools.find((candidate) => candidate.slug === tool.acquiredBy || candidate.id === tool.acquiredBy) ?? null
        : null;

    const relatedTools = findSimilarTools(tool).filter(
        (candidate) => !successorTool || candidate.slug !== successorTool.slug
    );

    return {
        tool,
        successorTool,
        relatedTools,
        builderSignal: builderSignals[tool.slug] ?? null,
        verificationSignal: {
            status: tool.status ?? (tool.isActive === false ? 'inactive' : 'active'),
            lastVerified: verifiedDate,
            addedDate: tool.addedDate ?? null,
            daysSinceVerified,
            isGithubRepo
        },
        ...seoFor(tool),
        compareLinks: compareLinksFor(tool.slug),
        alternativesLinks: alternativesLinksFor(tool.slug),
        bestLinks: fallbackBestLinks(tool),
        // Only the latest few events for this tool are serialised into the page.
        activity: recentActivityFor(params.slug, 5)
    };
};

export const entries: EntryGenerator = () => {
    return allTools.map((tool) => ({ slug: tool.slug }));
};
