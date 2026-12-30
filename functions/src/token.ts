import { createHmac, timingSafeEqual } from "node:crypto";
import { TOPIC_KEYS, type TopicKey } from "./config";

export interface TokenPayload {
  /** Normalised email address. */
  e: string;
  /** Chosen topics. */
  t: TopicKey[];
  /** Expiry, Unix seconds. */
  exp: number;
}

export type VerifyResult =
  | { ok: true; payload: TokenPayload }
  | { ok: false; reason: "invalid" | "expired" };

function sign(body: string, secret: string): Buffer {
  return createHmac("sha256", secret).update(body).digest();
}

/** Returns "<base64url payload>.<base64url HMAC-SHA256>". */
export function signToken(payload: TokenPayload, secret: string): string {
  if (!secret) throw new Error("Signing secret is empty");
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return body + "." + sign(body, secret).toString("base64url");
}

export function verifyToken(token: unknown, secret: string, nowSeconds = Math.floor(Date.now() / 1000)): VerifyResult {
  if (typeof token !== "string" || !secret || token.length > 2048) return { ok: false, reason: "invalid" };
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return { ok: false, reason: "invalid" };
  const [body, sig] = parts;
  if (!/^[A-Za-z0-9_-]+$/.test(body) || !/^[A-Za-z0-9_-]+$/.test(sig)) return { ok: false, reason: "invalid" };

  const given = Buffer.from(sig, "base64url");
  const expected = sign(body, secret);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return { ok: false, reason: "invalid" };

  let payload: unknown;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (!payload || typeof payload !== "object") return { ok: false, reason: "invalid" };
  const p = payload as Record<string, unknown>;
  if (typeof p.e !== "string" || !p.e || typeof p.exp !== "number" || !Number.isFinite(p.exp)) {
    return { ok: false, reason: "invalid" };
  }
  if (!Array.isArray(p.t) || p.t.length === 0 || !p.t.every((k) => (TOPIC_KEYS as readonly unknown[]).includes(k))) {
    return { ok: false, reason: "invalid" };
  }
  if (p.exp <= nowSeconds) return { ok: false, reason: "expired" };
  return { ok: true, payload: { e: p.e, t: [...new Set(p.t as TopicKey[])], exp: p.exp } };
}
