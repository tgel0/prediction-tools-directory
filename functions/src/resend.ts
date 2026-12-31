import { SEGMENT_ID, TOPICS, TOPIC_KEYS, FROM, type TopicKey } from "./config";

const API = "https://api.resend.com";

export class ResendError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

export interface Contact {
  id: string;
  email: string;
  unsubscribed: boolean;
}

type FetchLike = typeof fetch;

/**
 * Minimal Resend REST client. Endpoints follow the Resend API reference:
 *  - GET   /contacts/{email}
 *  - POST  /contacts                       { email, unsubscribed, segments: [{ id }] }
 *  - PATCH /contacts/{email}               { unsubscribed }
 *  - POST  /contacts/{email}/segments/{segmentId}
 *  - PATCH /contacts/{email}/topics        [{ id, subscription }]
 *  - POST  /emails
 */
export class ResendClient {
  constructor(
    private readonly apiKey: string,
    private readonly fetchImpl: FetchLike = fetch
  ) {}

  private async call(method: string, path: string, body?: unknown): Promise<{ status: number; json: any }> {
    const res = await this.fetchImpl(API + path, {
      method,
      headers: {
        Authorization: "Bearer " + this.apiKey,
        "Content-Type": "application/json",
        "User-Agent": "predictiontools-directory-newsletter/1.0"
      },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    let json: any = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }
    return { status: res.status, json };
  }

  private fail(action: string, status: number, json: any): never {
    const msg = json && typeof json.message === "string" ? json.message : "";
    throw new ResendError(`Resend ${action} failed (${status})${msg ? ": " + msg : ""}`, status);
  }

  async getContact(email: string): Promise<Contact | null> {
    const { status, json } = await this.call("GET", "/contacts/" + encodeURIComponent(email));
    if (status === 404) return null;
    if (status >= 300) this.fail("get contact", status, json);
    return { id: json.id, email: json.email, unsubscribed: Boolean(json.unsubscribed) };
  }

  /** Creates the contact as pending (unsubscribed: true) in the newsletter segment. */
  async createPendingContact(email: string): Promise<void> {
    const { status, json } = await this.call("POST", "/contacts", {
      email,
      unsubscribed: true,
      segments: [{ id: SEGMENT_ID }]
    });
    // A concurrent request may have created it first; that is fine.
    if (status >= 300 && !(status === 409 || /exist/i.test(String(json?.message ?? "")))) {
      this.fail("create contact", status, json);
    }
  }

  async setUnsubscribed(email: string, unsubscribed: boolean): Promise<void> {
    const { status, json } = await this.call("PATCH", "/contacts/" + encodeURIComponent(email), { unsubscribed });
    if (status >= 300) this.fail("update contact", status, json);
  }

  async addToSegment(email: string): Promise<void> {
    const { status, json } = await this.call(
      "POST",
      "/contacts/" + encodeURIComponent(email) + "/segments/" + SEGMENT_ID
    );
    if (status >= 300 && !/already/i.test(String(json?.message ?? ""))) this.fail("add to segment", status, json);
  }

  /** Opts the contact into the chosen topics and out of the others. */
  async setTopics(email: string, chosen: TopicKey[]): Promise<void> {
    const topics = TOPIC_KEYS.map((k) => ({
      id: TOPICS[k].id,
      subscription: chosen.includes(k) ? "opt_in" : "opt_out"
    }));
    const { status, json } = await this.call("PATCH", "/contacts/" + encodeURIComponent(email) + "/topics", topics);
    if (status >= 300) this.fail("update topics", status, json);
  }

  async sendEmail(msg: { to: string; subject: string; html: string; text: string }): Promise<void> {
    const { status, json } = await this.call("POST", "/emails", {
      from: FROM,
      to: [msg.to],
      reply_to: "support@predictiontools.directory",
      subject: msg.subject,
      html: msg.html,
      text: msg.text
    });
    if (status >= 300) this.fail("send email", status, json);
  }
}
