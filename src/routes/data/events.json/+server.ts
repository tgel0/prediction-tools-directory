import { loadAllEvents } from '$lib/server/events';

export const prerender = true;

// Raw directory history: every event from src/lib/data/events/*.json, oldest first.
export function GET() {
    const events = loadAllEvents();
    return new Response(JSON.stringify({ generatedFrom: 'src/lib/data/events', count: events.length, events }), {
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
}
