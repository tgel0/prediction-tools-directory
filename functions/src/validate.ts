import { TOPIC_KEYS, type TopicKey } from "./config";

export interface SubscribeInput {
  email: string;
  topics: TopicKey[];
  honeypot: boolean;
}

export type ValidationResult =
  | { ok: true; value: SubscribeInput }
  | { ok: false; error: "invalid_email" | "invalid_topics" | "invalid_body" };

// Pragmatic check: one @, no spaces, a dot in the domain, sane length.
const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,63}$/;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && email.length >= 6 && !email.includes("..") && EMAIL_RE.test(email);
}

export function validateSubscribe(body: unknown): ValidationResult {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "invalid_body" };
  const b = body as Record<string, unknown>;

  if (typeof b.email !== "string") return { ok: false, error: "invalid_email" };
  const email = normalizeEmail(b.email);
  if (!isValidEmail(email)) return { ok: false, error: "invalid_email" };

  let topics: TopicKey[];
  if (b.topics === undefined) {
    topics = ["weekly"];
  } else if (Array.isArray(b.topics)) {
    if (!b.topics.every((t) => typeof t === "string" && (TOPIC_KEYS as readonly string[]).includes(t))) {
      return { ok: false, error: "invalid_topics" };
    }
    topics = TOPIC_KEYS.filter((k) => (b.topics as string[]).includes(k));
    if (topics.length === 0) return { ok: false, error: "invalid_topics" };
  } else {
    return { ok: false, error: "invalid_topics" };
  }

  const honeypot = typeof b.website === "string" ? b.website.trim().length > 0 : b.website !== undefined && b.website !== null;
  return { ok: true, value: { email, topics, honeypot } };
}
