// Local test server (no Firebase, no secrets in the repo). Run: npm run serve:local
// Uses RESEND_API_KEY and NEWSLETTER_SIGNING_SECRET from the environment. With RESEND_DRY_RUN=1
// it logs outgoing mail instead of calling Resend.
import { createServer } from "node:http";
import { handleConfirm, handleSubscribe } from "./handlers";
import { ResendClient } from "./resend";

const dry = process.env.RESEND_DRY_RUN === "1";
const real = new ResendClient(process.env.RESEND_API_KEY ?? "");
const memory = new Map<string, { unsubscribed: boolean }>();
const resend = dry
  ? {
      async getContact(e: string) {
        const c = memory.get(e);
        return c ? { id: e, email: e, unsubscribed: c.unsubscribed } : null;
      },
      async createPendingContact(e: string) {
        memory.set(e, { unsubscribed: true });
      },
      async setUnsubscribed(e: string, u: boolean) {
        memory.set(e, { unsubscribed: u });
      },
      async addToSegment() {},
      async setTopics() {},
      async sendEmail(m: { to: string; text: string }) {
        console.log("--- confirmation email to", m.to, "\n" + m.text);
      }
    }
  : real;

const deps = { resend, signingSecret: process.env.NEWSLETTER_SIGNING_SECRET ?? "local-dev-secret" };

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  const raw = Buffer.concat(chunks).toString("utf8");
  const ip = req.socket.remoteAddress ?? "local";
  const r =
    url.pathname === "/api/subscribe"
      ? await handleSubscribe({ method: req.method ?? "", body: raw, ip }, deps)
      : url.pathname === "/api/confirm"
        ? await handleConfirm({ method: req.method ?? "", token: url.searchParams.get("token"), ip }, deps)
        : { status: 404, body: { ok: false } };
  if (r.redirect) {
    res.writeHead(r.status, { Location: r.redirect });
    res.end();
    return;
  }
  res.writeHead(r.status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(r.body ?? {}));
}).listen(Number(process.env.PORT ?? 8787), () => console.log("local newsletter server on :" + (process.env.PORT ?? 8787)));
