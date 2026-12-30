import { TOPICS, type TopicKey } from "./config";

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export function topicList(topics: TopicKey[]): string {
  const labels = topics.map((t) => TOPICS[t].label);
  if (labels.length <= 1) return labels.join("");
  return labels.slice(0, -1).join(", ") + " and " + labels[labels.length - 1];
}

/** Plain, Neutral ground style confirmation email: HTML plus text. */
export function confirmationEmail(confirmUrl: string, topics: TopicKey[]): { subject: string; html: string; text: string } {
  const list = topicList(topics);
  const url = escapeHtml(confirmUrl);
  const subject = "Confirm your predictiontools.directory subscription";

  const text = [
    "Confirm your subscription",
    "",
    "Please confirm that you want to receive " + list + " from predictiontools.directory.",
    "",
    "Confirm: " + confirmUrl,
    "",
    "This link expires in 48 hours. If you did not request this, you can ignore this email and nothing will be sent to you.",
    "",
    "predictiontools.directory · https://predictiontools.directory",
    "Privacy: https://predictiontools.directory/privacy"
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f2ee;font-family:Helvetica,Arial,sans-serif;color:#1a1a1a;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ee;">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e2ded7;border-radius:12px;">
        <tr><td style="padding:28px 28px 8px;font-family:Menlo,Consolas,monospace;font-size:12px;letter-spacing:0.04em;color:#6b6660;">predictiontools.directory</td></tr>
        <tr><td style="padding:0 28px 8px;font-size:22px;font-weight:600;letter-spacing:-0.02em;">Confirm your subscription</td></tr>
        <tr><td style="padding:8px 28px 20px;font-size:15px;line-height:1.55;color:#3d3a36;">
          Please confirm that you want to receive ${escapeHtml(list)} from predictiontools.directory.
        </td></tr>
        <tr><td style="padding:0 28px 24px;">
          <a href="${url}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:11px 20px;border-radius:999px;">Confirm subscription</a>
        </td></tr>
        <tr><td style="padding:0 28px 24px;font-size:13px;line-height:1.55;color:#6b6660;">
          This link expires in 48 hours. If you did not request this, you can ignore this email and nothing will be sent to you.<br>
          If the button does not work, copy this link into your browser:<br>
          <a href="${url}" style="color:#6b6660;word-break:break-all;">${url}</a>
        </td></tr>
        <tr><td style="padding:16px 28px 24px;border-top:1px solid #e2ded7;font-size:12px;color:#6b6660;">
          <a href="https://predictiontools.directory" style="color:#6b6660;">predictiontools.directory</a> ·
          <a href="https://predictiontools.directory/privacy" style="color:#6b6660;">Privacy</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return { subject, html, text };
}
