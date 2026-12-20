import { onContent } from "@/content/live";

/** A content value like "[CORRECT_DOMAIN]" is an unfilled placeholder. */
export function isPlaceholder(value: string | undefined | null): boolean {
  return !value || /^\[.*\]$/.test(value.trim());
}

/**
 * Review mode. Placeholders have been filled with SAMPLE data (see PLACEHOLDERS.md).
 * Set NEXT_PUBLIC_SHOW_PLACEHOLDERS=true to highlight sample content (orange "Sample" badges and any
 * remaining placeholder boxes) while reviewing. Default: off.
 */
export const SHOW_PLACEHOLDERS = process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "true";

/** Absolute site URL, no trailing slash. Priority: env → correct domain → current live domain. */
export let SITE_URL = "";

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path === "/" ? "" : path}`;
}

/** Public email: the professional address once supplied, otherwise the Gmail fallback. */
export let PUBLIC_EMAIL = "";

/** Where quote requests are delivered. */
export let QUOTES_EMAIL = "";
let WHATSAPP = "";

// Recomputed whenever published content changes (see content/live.ts).
onContent(({ site: { site }, contact: { contact } }) => {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  SITE_URL = env ? env.replace(/\/$/, "") : !isPlaceholder(site.correctDomain) ? site.correctDomain.replace(/\/$/, "") : site.legacyDomain;
  PUBLIC_EMAIL = isPlaceholder(contact.email) ? contact.emailFallback : contact.email;
  QUOTES_EMAIL = isPlaceholder(contact.quotesEmail) ? PUBLIC_EMAIL : contact.quotesEmail;
  WHATSAPP = contact.whatsapp;
});

/** https://wa.me link with a prefilled message. */
export function whatsappLink(message = "Hello Nevada Engineering, I would like to make an enquiry."): string {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export const CURRENT_YEAR = new Date().getFullYear();
