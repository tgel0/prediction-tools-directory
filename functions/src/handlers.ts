import { SITE_ORIGIN, TOKEN_TTL_SECONDS, type TopicKey } from "./config";
import { confirmationEmail } from "./email";
import { RateLimiter } from "./ratelimit";
import type { ResendClient } from "./resend";
import { signToken, verifyToken } from "./token";
import { validateSubscribe } from "./validate";

export interface Deps {
  resend: Pick<
    ResendClient,
    "getContact" | "createPendingContact" | "setUnsubscribed" | "addToSegment" | "setTopics" | "sendEmail"
  >;
  signingSecret: string;
  now?: () => number;
  log?: (msg: string, err?: unknown) => void;
}

export interface HttpResult {
  status: number;
  body?: Record<string, unknown>;
  redirect?: string;
  headers?: Record<string, string>;
}

// Same response whether the address is new, pending or already subscribed.
const ACCEPTED = { ok: true, message: "Check your inbox to confirm your subscription." };

const subscribeLimiter = new RateLimiter(5, 10 * 60 * 1000);
const confirmLimiter = new RateLimiter(30, 10 * 60 * 1000);

export const CONFIRMED_PATH = "/newsletter/confirmed";
export const ERROR_PATH = "/newsletter/error";

export async function handleSubscribe(
  input: { method: string; body: unknown; ip: string; contentType?: string },
  deps: Deps
): Promise<HttpResult> {
  if (input.method !== "POST") return { status: 405, body: { ok: false, error: "method_not_allowed" }, headers: { Allow: "POST" } };

  if (!subscribeLimiter.allow(input.ip || "unknown", deps.now?.())) {
    return { status: 429, body: { ok: false, error: "rate_limited" } };
  }

  let body = input.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return { status: 400, body: { ok: false, error: "invalid_body" } };
    }
  }
  const v = validateSubscribe(body);
  if (!v.ok) return { status: 400, body: { ok: false, error: v.error } };

  // Honeypot filled: pretend success, do nothing.
  if (v.value.honeypot) return { status: 200, body: ACCEPTED };

  const { email, topics } = v.value;
  try {
    const existing = await deps.resend.getContact(email);
    if (!existing) {
      await deps.resend.createPendingContact(email);
    } else {
      // Never flip an already-subscribed contact back to pending: that would silently
      // unsubscribe them. Pending and previously unsubscribed contacts stay unsubscribed
      // until they confirm.
      await deps.resend.addToSegment(email);
    }

    const nowSec = Math.floor((deps.now?.() ?? Date.now()) / 1000);
    const token = signToken({ e: email, t: topics, exp: nowSec + TOKEN_TTL_SECONDS }, deps.signingSecret);
    const url = SITE_ORIGIN + "/api/confirm?token=" + encodeURIComponent(token);
    const mail = confirmationEmail(url, topics);
    await deps.resend.sendEmail({ to: email, ...mail });
  } catch (err) {
    deps.log?.("subscribe failed", err);
    return { status: 502, body: { ok: false, error: "upstream_error" } };
  }
  return { status: 200, body: ACCEPTED };
}

export async function handleConfirm(
  input: { method: string; token: unknown; ip: string },
  deps: Deps
): Promise<HttpResult> {
  const noStore = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
  if (input.method !== "GET" && input.method !== "HEAD") {
    return { status: 405, body: { ok: false, error: "method_not_allowed" }, headers: { Allow: "GET" } };
  }
  if (!confirmLimiter.allow(input.ip || "unknown", deps.now?.())) {
    return { status: 429, redirect: ERROR_PATH + "?reason=rate_limited", headers: noStore };
  }
  const nowSec = Math.floor((deps.now?.() ?? Date.now()) / 1000);
  const v = verifyToken(input.token, deps.signingSecret, nowSec);
  if (!v.ok) return { status: 302, redirect: ERROR_PATH + "?reason=" + v.reason, headers: noStore };

  const { e: email, t: topics } = v.payload;
  try {
    const existing = await deps.resend.getContact(email);
    if (!existing) {
      // The pending record was removed in the meantime; recreate it as subscribed.
      await deps.resend.createPendingContact(email);
    }
    await deps.resend.addToSegment(email);
    await deps.resend.setTopics(email, topics as TopicKey[]);
    await deps.resend.setUnsubscribed(email, false);
  } catch (err) {
    deps.log?.("confirm failed", err);
    return { status: 302, redirect: ERROR_PATH + "?reason=server", headers: noStore };
  }
  return { status: 302, redirect: CONFIRMED_PATH, headers: noStore };
}
