import { site } from "@/content/site";
import { contact } from "@/content/contact";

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
export const SITE_URL: string = (() => {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  if (env) return env.replace(/\/$/, "");
  if (!isPlaceholder(site.correctDomain)) return site.correctDomain.replace(/\/$/, "");
  return site.legacyDomain;
})();

export function absoluteUrl(path = "/"): string {
  return `${SITE_URL}${path === "/" ? "" : path}`;
}

/** Public email: the professional address once supplied, otherwise the Gmail fallback. */
export const PUBLIC_EMAIL: string = isPlaceholder(contact.email) ? contact.emailFallback : contact.email;

/** Where quote requests are delivered. */
export const QUOTES_EMAIL: string = isPlaceholder(contact.quotesEmail) ? PUBLIC_EMAIL : contact.quotesEmail;

/** https://wa.me link with a prefilled message. */
export function whatsappLink(message = "Hello Nevada Engineering, I would like to make an enquiry."): string {
  return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const CURRENT_YEAR = new Date().getFullYear();
