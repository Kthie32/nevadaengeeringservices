"use server";

import { getProduct } from "@/content/products";
import { getService } from "@/content/services";
import { PUBLIC_EMAIL, QUOTES_EMAIL } from "@/lib/config";
import { appendPrivate, readContent } from "@/lib/admin/store";
import { ensureContent } from "@/lib/liveContent";

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string>;
};

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB total
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"];
const PHONE_RE = /^\+?[0-9 ()-]{9,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Human-readable label for a "service:slug" / "product:slug" / "other" selection. */
function describeSubject(value: string) {
  const [kind, slug] = value.split(":");
  if (kind === "service") return getService(slug)?.title ?? value;
  if (kind === "product") return getProduct(slug)?.name ?? value;
  return "Other / not sure";
}

/**
 * EMAIL STUB — sends via the Resend HTTP API when RESEND_API_KEY and MAIL_FROM are set;
 * otherwise logs the submission to the server console so nothing is lost during development.
 * Swap for any provider (SMTP, SendGrid, Mailgun) by replacing this function only.
 */
async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: { filename: string; content: string }[];
}) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  if (!key || !from) {
    console.info("[forms] Email not configured — submission logged instead:", {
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
  if (!res.ok) throw new Error(`Email provider responded ${res.status}`);
}

function rows(data: [string, string][]) {
  return `<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${data
    .map(([k, v]) => `<tr><td style="font-weight:bold;vertical-align:top">${escapeHtml(k)}</td><td>${escapeHtml(v || "—").replace(/\n/g, "<br>")}</td></tr>`)
    .join("")}</table>`;
}

/** Honeypot: a hidden field only bots fill in. Logged so a false positive is never silent. */
function isSpam(fd: FormData): boolean {
  const v = str(fd, "nes_hp_x7");
  if (v) console.warn("[forms] Submission dropped as spam (hidden honeypot field was filled):", JSON.stringify(v).slice(0, 80));
  return Boolean(v);
}

export async function submitQuote(_prev: FormState, fd: FormData): Promise<FormState> {
  await ensureContent();
  // Honeypot: real users never fill this hidden field.
  if (isSpam(fd)) return { status: "success" };

  const data = {
    name: str(fd, "name"),
    company: str(fd, "company"),
    phone: str(fd, "phone"),
    email: str(fd, "email"),
    subject: str(fd, "subject"),
    location: str(fd, "location"),
    description: str(fd, "description"),
    preferred: str(fd, "preferred") || "Call",
  };

  const errors: Record<string, string> = {};
  if (data.name.length < 2) errors.name = "Please enter your name.";
  if (!PHONE_RE.test(data.phone)) errors.phone = "Please enter a valid phone number, e.g. +256 700 000 000.";
  if (data.email && !EMAIL_RE.test(data.email)) errors.email = "Please enter a valid email address.";
  if (data.preferred === "Email" && !data.email) errors.email = "Please add your email so we can reply by email.";
  if (!data.subject) errors.subject = "Please choose a service or product.";
  if (data.location.length < 2) errors.location = "Please tell us where the work or delivery is.";
  if (data.description.length < 10) errors.description = "Please describe your project in a few words (at least 10 characters).";

  const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const total = files.reduce((n, f) => n + f.size, 0);
  if (total > MAX_UPLOAD_BYTES) errors.files = "Attachments must be 10 MB or less in total.";
  else if (files.some((f) => !ALLOWED_TYPES.includes(f.type))) errors.files = "Please upload photos (JPG, PNG, WebP, HEIC) or PDF drawings only.";

  if (Object.keys(errors).length) return { status: "error", message: "Please correct the highlighted fields.", fieldErrors: errors };

  try {
    const attachments = await Promise.all(
      files.map(async (f) => ({ filename: f.name, content: Buffer.from(await f.arrayBuffer()).toString("base64") })),
    );
    await sendEmail({
      to: QUOTES_EMAIL,
      subject: `Quote request: ${describeSubject(data.subject)} — ${data.name}`,
      replyTo: data.email || undefined,
      html: rows([
        ["Name", data.name],
        ["Company", data.company],
        ["Phone", data.phone],
        ["Email", data.email],
        ["Service / product", describeSubject(data.subject)],
        ["Location", data.location],
        ["Preferred contact", data.preferred],
        ["Project description", data.description],
        ["Attachments", files.map((f) => f.name).join(", ")],
      ]),
      attachments,
    });
    // Also store it so it appears in the admin Quote-requests board (best-effort).
    try {
      const existing = (await readContent("quotes").catch(() => ({}))) as { quotes?: unknown[] };
      const quotes = Array.isArray(existing.quotes) ? existing.quotes : [];
      const ref = `NES-${String(quotes.length + 1).padStart(4, "0")}`;
      await appendPrivate("quotes", "quotes", { id: `qt_${Date.now().toString(36)}`, ref, name: data.name, org: data.company, location: data.location, service: describeSubject(data.subject), email: data.email, phone: data.phone, message: data.description, status: "new", items: files.length, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    } catch {
      /* read-only host: emailed only */
    }
    return { status: "success", message: "Thank you — your quote request has been sent. Our team will contact you during working hours." };
  } catch (err) {
    console.error("[forms] Quote submission failed:", err);
    return { status: "error", message: "Sorry, we couldn't send your request. Please call or WhatsApp us instead." };
  }
}

/* ───────────────────────── Generic forms (Admin → Website → Forms) ───────────────────────── */

/**
 * Handles ANY form built in the admin. The form's own configuration (fields, required, options)
 * is re-checked here on the server, so a tampered browser can't skip validation. Submissions are
 * stored in Admin → Messages (formKey = the form) and emailed to the form's notify address.
 */
export async function submitForm(_prev: FormState, fd: FormData): Promise<FormState> {
  await ensureContent();
  if (isSpam(fd)) return { status: "success" };
  const { getForm } = await import("@/content/forms");
  const form = getForm(str(fd, "__form"));
  if (!form || !form.active) return { status: "error", message: "This form is not available right now. Please call or WhatsApp us instead." };

  const values: { label: string; name: string; type: string; value: string }[] = [];
  const errors: Record<string, string> = {};
  const files: File[] = [];
  for (const f of form.fields) {
    if (f.type === "file") {
      for (const x of fd.getAll(f.name)) if (x instanceof File && x.size > 0) files.push(x);
      continue;
    }
    let v = f.type === "chooseSeveral" ? fd.getAll(f.name).map(String).join(", ") : str(fd, f.name);
    v = v.slice(0, f.type === "longText" ? 5000 : 300);
    if (f.type === "tickBox") v = fd.get(f.name) ? "Yes" : "";
    if (f.required && !v) errors[f.name] = f.type === "tickBox" ? "Please tick this box to continue." : `Please fill in “${f.label}”.`;
    else if (v && f.type === "email" && !EMAIL_RE.test(v)) errors[f.name] = "Please enter a valid email address.";
    else if (v && f.type === "phone" && !PHONE_RE.test(v)) errors[f.name] = "Please enter a valid phone number.";
    else if (v && ["dropdown", "chooseOne", "select", "radio"].includes(f.type) && f.options?.length && !f.options.includes(v)) errors[f.name] = "Please choose one of the options.";
    values.push({ label: f.label, name: f.name, type: f.type, value: v });
  }
  const one = form.requireOneOf ?? [];
  if (one.length && one.every((n) => !str(fd, n))) errors[one[0]] = `Please give ${one.map((n) => form.fields.find((f) => f.name === n)?.label ?? n).join(" or ")}.`;
  const total = files.reduce((s, f) => s + f.size, 0);
  if (files.some((f) => !ALLOWED_TYPES.includes(f.type))) return { status: "error", message: "Attachments must be photos (JPG, PNG, WebP) or PDF files.", fieldErrors: errors };
  if (total > MAX_UPLOAD_BYTES) return { status: "error", message: "Attachments are too large (10 MB in total). Please send fewer or smaller files.", fieldErrors: errors };
  if (Object.keys(errors).length) return { status: "error", message: "Please correct the highlighted fields.", fieldErrors: errors };

  // Map common fields onto the inbox columns; everything else goes into the message body.
  const byType = (t: string) => values.find((v) => v.type === t && v.value)?.value ?? "";
  const byName = (...n: string[]) => values.find((v) => n.includes(v.name) && v.value)?.value ?? "";
  const name = byName("name", "fullName", "full_name") || values.find((v) => v.type === "shortText" && v.value)?.value || "Website visitor";
  const email = byType("email");
  const phone = byType("phone");
  const subject = byName("subject", "topic");
  const mainMsg = byName("message", "details", "description");
  const extra = values.filter((v) => v.value && !["name", "fullName", "full_name", "subject", "topic", "message", "details", "description"].includes(v.name) && v.type !== "email" && v.type !== "phone");
  const message = [mainMsg, ...extra.map((v) => `${v.label}: ${v.value}`)].filter(Boolean).join("\n");

  try {
    const attachments = await Promise.all(files.map(async (f) => ({ filename: f.name, content: Buffer.from(await f.arrayBuffer()).toString("base64") })));
    await sendEmail({
      to: form.notifyEmail && EMAIL_RE.test(form.notifyEmail) ? form.notifyEmail : PUBLIC_EMAIL,
      subject: `Website ${form.name}: ${subject || name}`,
      replyTo: email || undefined,
      html: rows([...values.map((v) => [v.label, v.value] as [string, string]), ...(files.length ? [["Attachments", files.map((f) => f.name).join(", ")] as [string, string]] : [])]),
      attachments,
    });
    await appendPrivate("messages", "messages", {
      id: `m_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
      formKey: form.key,
      name,
      email,
      phone,
      subject,
      message: message + (files.length ? `\nAttachments (emailed): ${files.map((f) => f.name).join(", ")}` : ""),
      fields: Object.fromEntries(values.map((v) => [v.label, v.value])),
      status: "new",
      createdAt: new Date().toISOString(),
    });
    return { status: "success", message: form.successMessage || "Thank you — we have received your message and will get back to you during working hours." };
  } catch (err) {
    console.error(`[forms] "${form.key}" submission failed:`, err);
    return { status: "error", message: "Sorry, we couldn't send this. Please call or WhatsApp us instead." };
  }
}
