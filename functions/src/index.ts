import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { logger } from "firebase-functions";
import { handleConfirm, handleSubscribe } from "./handlers";
import { ResendClient } from "./resend";

const RESEND_API_KEY = defineSecret("RESEND_API_KEY");
const NEWSLETTER_SIGNING_SECRET = defineSecret("NEWSLETTER_SIGNING_SECRET");

function clientIp(req: { ip?: string; headers: Record<string, unknown> }): string {
  // Behind Firebase Hosting, req.ip is the visitor. Fall back to the first X-Forwarded-For hop.
  if (req.ip) return req.ip;
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff) return xff.split(",")[0].trim();
  return "unknown";
}

export const newsletter = onRequest(
  {
    region: "europe-west1",
    secrets: [RESEND_API_KEY, NEWSLETTER_SIGNING_SECRET],
    memory: "256MiB",
    timeoutSeconds: 30,
    maxInstances: 5,
    cors: false,
    invoker: "public"
  },
  async (req, res) => {
    const deps = {
      resend: new ResendClient(RESEND_API_KEY.value()),
      signingSecret: NEWSLETTER_SIGNING_SECRET.value(),
      log: (msg: string, err?: unknown) => logger.error(msg, err instanceof Error ? err.message : err)
    };
    const path = (req.path || req.url.split("?")[0]).replace(/\/+$/, "");
    const ip = clientIp(req as any);

    let result;
    if (path.endsWith("/api/subscribe")) {
      result = await handleSubscribe(
        { method: req.method, body: req.body, ip, contentType: req.headers["content-type"] },
        deps
      );
    } else if (path.endsWith("/api/confirm")) {
      result = await handleConfirm({ method: req.method, token: req.query.token, ip }, deps);
    } else {
      result = { status: 404, body: { ok: false, error: "not_found" } };
    }

    for (const [k, v] of Object.entries(result.headers ?? {})) res.setHeader(k, v);
    if (result.redirect) {
      res.redirect(result.status, result.redirect);
      return;
    }
    res.setHeader("Cache-Control", "no-store");
    res.status(result.status).json(result.body ?? {});
  }
);
