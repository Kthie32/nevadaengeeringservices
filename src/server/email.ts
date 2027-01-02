import "server-only";

export type EmailAttachment = { filename: string; content: string /* base64 */ };

/**
 * Sends an email through the Resend HTTP API when RESEND_API_KEY and MAIL_FROM are set. Otherwise it
 * logs the submission to the server console, so nothing is lost during development.
 * To use another provider (SMTP, SendGrid, Mailgun), replace this function only.
 */
export async function sendEmail(opts: { to: string; subject: string; html: string; replyTo?: string; attachments?: EmailAttachment[] }): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) {
    console.info("[email] Not configured (RESEND_API_KEY / MAIL_FROM) — logged instead:", {
      to: opts.to,
      subject: opts.subject,
      replyTo: opts.replyTo,
      attachments: opts.attachments?.map((a) => a.filename),
    });
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [opts.to], subject: opts.subject, html: opts.html, reply_to: opts.replyTo, attachments: opts.attachments }),
  });
  if (!res.ok) throw new Error(`Email provider responded ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c]);

/** A simple two-column HTML table of label → value rows (values are escaped). */
export function emailTable(data: [string, string][]): string {
  return `<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${data
    .map(([k, v]) => `<tr><td style="font-weight:bold;vertical-align:top">${escapeHtml(k)}</td><td>${escapeHtml(v || "—").replace(/\n/g, "<br>")}</td></tr>`)
    .join("")}</table>`;
}
