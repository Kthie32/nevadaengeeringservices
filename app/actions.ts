"use server";

import { getProduct } from "@/content/products";
import { getService } from "@/content/services";
import { PUBLIC_EMAIL, QUOTES_EMAIL } from "@/lib/config";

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

export async function submitQuote(_prev: FormState, fd: FormData): Promise<FormState> {
  // Honeypot: real users never fill this hidden field.
  if (str(fd, "website")) return { status: "success" };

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
    return { status: "success", message: "Thank you — your quote request has been sent. Our team will contact you during working hours." };
  } catch (err) {
    console.error("[forms] Quote submission failed:", err);
    return { status: "error", message: "Sorry, we couldn't send your request. Please call or WhatsApp us instead." };
  }
}

export async function submitContact(_prev: FormState, fd: FormData): Promise<FormState> {
  if (str(fd, "website")) return { status: "success" };

  const data = { name: str(fd, "name"), company: str(fd, "company"), email: str(fd, "email"), phone: str(fd, "phone"), subject: str(fd, "subject"), message: str(fd, "message") };
  const errors: Record<string, string> = {};
  if (data.name.length < 2) errors.name = "Please enter your name.";
  if (!data.email && !data.phone) errors.email = "Please give an email address or a phone number.";
  if (data.email && !EMAIL_RE.test(data.email)) errors.email = "Please enter a valid email address.";
  if (data.phone && !PHONE_RE.test(data.phone)) errors.phone = "Please enter a valid phone number.";
  if (data.message.length < 10) errors.message = "Please write a short message (at least 10 characters).";
  if (Object.keys(errors).length) return { status: "error", message: "Please correct the highlighted fields.", fieldErrors: errors };

  try {
    await sendEmail({
      to: PUBLIC_EMAIL,
      subject: data.subject ? `Website message: ${data.subject} — ${data.name}` : `Website message from ${data.name}`,
      replyTo: data.email || undefined,
      html: rows([
        ["Name", data.name],
        ["Company", data.company],
        ["Email", data.email],
        ["Phone", data.phone],
        ["Subject", data.subject],
        ["Message", data.message],
      ]),
    });
    return { status: "success", message: "Thank you — your message has been sent. We will get back to you during working hours." };
  } catch (err) {
    console.error("[forms] Contact submission failed:", err);
    return { status: "error", message: "Sorry, we couldn't send your message. Please call or WhatsApp us instead." };
  }
}
