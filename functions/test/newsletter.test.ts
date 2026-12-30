import { test } from "node:test";
import assert from "node:assert/strict";
import { signToken, verifyToken } from "../src/token";
import { validateSubscribe } from "../src/validate";
import { RateLimiter } from "../src/ratelimit";
import { handleConfirm, handleSubscribe } from "../src/handlers";
import { confirmationEmail } from "../src/email";

const SECRET = "test-secret";

test("token round trip", () => {
  const t = signToken({ e: "a@example.com", t: ["weekly", "research"], exp: 2000 }, SECRET);
  const v = verifyToken(t, SECRET, 1000);
  assert.equal(v.ok, true);
  if (v.ok) {
    assert.equal(v.payload.e, "a@example.com");
    assert.deepEqual(v.payload.t, ["weekly", "research"]);
  }
});

test("tampered token is rejected", () => {
  const t = signToken({ e: "a@example.com", t: ["weekly"], exp: 2000 }, SECRET);
  const [body, sig] = t.split(".");
  const forged = Buffer.from(JSON.stringify({ e: "b@example.com", t: ["weekly"], exp: 2000 })).toString("base64url");
  assert.deepEqual(verifyToken(forged + "." + sig, SECRET, 1000), { ok: false, reason: "invalid" });
  assert.deepEqual(verifyToken(body + "." + sig.slice(0, -2) + "xx", SECRET, 1000), { ok: false, reason: "invalid" });
  assert.deepEqual(verifyToken(t, "other-secret", 1000), { ok: false, reason: "invalid" });
  assert.deepEqual(verifyToken("garbage", SECRET, 1000), { ok: false, reason: "invalid" });
  assert.deepEqual(verifyToken(undefined, SECRET, 1000), { ok: false, reason: "invalid" });
});

test("expired token is reported as expired", () => {
  const t = signToken({ e: "a@example.com", t: ["weekly"], exp: 1000 }, SECRET);
  assert.deepEqual(verifyToken(t, SECRET, 1000), { ok: false, reason: "expired" });
  assert.deepEqual(verifyToken(t, SECRET, 5000), { ok: false, reason: "expired" });
});

test("validation", () => {
  const ok = validateSubscribe({ email: "  Tomi@Example.COM ", topics: ["research", "weekly"] });
  assert.equal(ok.ok, true);
  if (ok.ok) {
    assert.equal(ok.value.email, "tomi@example.com");
    assert.deepEqual(ok.value.topics, ["weekly", "research"]);
    assert.equal(ok.value.honeypot, false);
  }
  const def = validateSubscribe({ email: "a@example.com" });
  assert.equal(def.ok && def.value.topics.join(), "weekly");
  assert.deepEqual(validateSubscribe({ email: "nope" }), { ok: false, error: "invalid_email" });
  assert.deepEqual(validateSubscribe({ email: "a@b" }), { ok: false, error: "invalid_email" });
  assert.deepEqual(validateSubscribe({ email: "a b@example.com" }), { ok: false, error: "invalid_email" });
  assert.deepEqual(validateSubscribe({ email: "a@example.com", topics: [] }), { ok: false, error: "invalid_topics" });
  assert.deepEqual(validateSubscribe({ email: "a@example.com", topics: ["daily"] }), { ok: false, error: "invalid_topics" });
  assert.deepEqual(validateSubscribe(null), { ok: false, error: "invalid_body" });
  const hp = validateSubscribe({ email: "a@example.com", website: "http://spam" });
  assert.equal(hp.ok && hp.value.honeypot, true);
});

test("rate limiter", () => {
  const rl = new RateLimiter(2, 1000);
  assert.equal(rl.allow("ip", 0), true);
  assert.equal(rl.allow("ip", 1), true);
  assert.equal(rl.allow("ip", 2), false);
  assert.equal(rl.allow("other", 2), true);
  assert.equal(rl.allow("ip", 1002), true);
});

function fakeResend(initial: Record<string, boolean> = {}) {
  const contacts = new Map(Object.entries(initial));
  const calls: string[] = [];
  const sent: { to: string; text: string }[] = [];
  return {
    contacts,
    calls,
    sent,
    async getContact(e: string) {
      calls.push("get");
      return contacts.has(e) ? { id: e, email: e, unsubscribed: contacts.get(e)! } : null;
    },
    async createPendingContact(e: string) {
      calls.push("create");
      contacts.set(e, true);
    },
    async setUnsubscribed(e: string, u: boolean) {
      calls.push("unsub:" + u);
      contacts.set(e, u);
    },
    async addToSegment() {
      calls.push("segment");
    },
    async setTopics(e: string, t: string[]) {
      calls.push("topics:" + t.join(","));
    },
    async sendEmail(m: { to: string; text: string }) {
      calls.push("send");
      sent.push(m);
    }
  };
}

test("subscribe creates pending contact and sends confirmation; response is identical for existing subscribers", async () => {
  const r = fakeResend({ "sub@example.com": false });
  const deps = { resend: r, signingSecret: SECRET };
  const a = await handleSubscribe({ method: "POST", body: { email: "new@example.com", topics: ["weekly"] }, ip: "1.1.1.1" }, deps);
  assert.equal(a.status, 200);
  assert.equal(r.contacts.get("new@example.com"), true);
  const b = await handleSubscribe({ method: "POST", body: { email: "sub@example.com", topics: ["monthly"] }, ip: "1.1.1.2" }, deps);
  assert.deepEqual(a.body, b.body);
  assert.equal(r.contacts.get("sub@example.com"), false, "already subscribed contact must not be flipped to pending");
  assert.equal(r.sent.length, 2);
});

test("honeypot returns success without side effects", async () => {
  const r = fakeResend();
  const res = await handleSubscribe({ method: "POST", body: { email: "bot@example.com", website: "x" }, ip: "2.2.2.2" }, { resend: r, signingSecret: SECRET });
  assert.equal(res.status, 200);
  assert.equal(r.calls.length, 0);
});

test("confirm subscribes, sets topics, and is idempotent", async () => {
  const r = fakeResend();
  const deps = { resend: r, signingSecret: SECRET };
  await handleSubscribe({ method: "POST", body: JSON.stringify({ email: "c@example.com", topics: ["monthly"] }), ip: "3.3.3.3" }, deps);
  const link = r.sent[0].text.match(/token=([^\s]+)/)![1];
  const token = decodeURIComponent(link);
  const c1 = await handleConfirm({ method: "GET", token, ip: "3.3.3.3" }, deps);
  assert.equal(c1.redirect, "/newsletter/confirmed");
  assert.equal(r.contacts.get("c@example.com"), false);
  assert.ok(r.calls.includes("topics:monthly"));
  const c2 = await handleConfirm({ method: "GET", token, ip: "3.3.3.3" }, deps);
  assert.equal(c2.redirect, "/newsletter/confirmed");
  assert.equal(r.contacts.get("c@example.com"), false);
});

test("confirm with bad or expired token redirects to error page", async () => {
  const r = fakeResend();
  const deps = { resend: r, signingSecret: SECRET };
  const bad = await handleConfirm({ method: "GET", token: "abc.def", ip: "4.4.4.4" }, deps);
  assert.equal(bad.redirect, "/newsletter/error?reason=invalid");
  const old = signToken({ e: "x@example.com", t: ["weekly"], exp: 10 }, SECRET);
  const exp = await handleConfirm({ method: "GET", token: old, ip: "4.4.4.4" }, deps);
  assert.equal(exp.redirect, "/newsletter/error?reason=expired");
  assert.equal(r.calls.length, 0);
});

test("confirmation email has html and text with the link", () => {
  const m = confirmationEmail("https://predictiontools.directory/api/confirm?token=abc", ["weekly", "monthly"]);
  assert.ok(m.html.includes("token=abc"));
  assert.ok(m.text.includes("Weekly dispatch and Monthly report"));
});
