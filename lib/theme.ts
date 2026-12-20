/**
 * DESIGN TOKENS — the website's brand colours, fonts and button shape.
 *
 * Tailwind classes such as `bg-royal`, `text-ink-muted`, `border-line` read CSS variables
 * (`--c-royal` …) instead of fixed colours (see tailwind.config.ts). The defaults below are the
 * current Nevada palette, so the site looks the same until an admin changes something in
 * Settings → Branding & identity. Values are stored in settings.json → theme.tokens (Firebase).
 *
 * This file must stay dependency-free: tailwind.config.ts imports it.
 */

export type TokenKey =
  | "royal" | "royalDark" | "royalDeep" | "royalLight" | "royalBright" | "royalSky" | "royalTint" | "royalInk"
  | "accent" | "accentHover" | "ink" | "inkMuted" | "surface" | "mist" | "line";

export type TokenDef = { key: TokenKey; label: string; help: string; group: "Brand" | "Buttons & links" | "Text" | "Backgrounds"; default: string };

export const TOKENS: TokenDef[] = [
  { key: "royal", label: "Primary", help: "Main brand blue: section accents, icons, highlights", group: "Brand", default: "#1F45C4" },
  { key: "royalDark", label: "Primary — dark", help: "Header, footer and dark bands", group: "Brand", default: "#0E2A8C" },
  { key: "royalDeep", label: "Primary — deepest", help: "Darkest backgrounds and overlays", group: "Brand", default: "#0A1F6B" },
  { key: "royalLight", label: "Primary — light", help: "Gradients and soft highlights", group: "Brand", default: "#3A6BF0" },
  { key: "royalSky", label: "Highlight", help: "Light accent on dark backgrounds", group: "Brand", default: "#7DB4FF" },
  { key: "royalBright", label: "Secondary", help: "Bright blue used in icon discs and links", group: "Brand", default: "#2563EB" },
  { key: "accent", label: "Button colour", help: "Main call-to-action buttons", group: "Buttons & links", default: "#2563EB" },
  { key: "accentHover", label: "Button hover / link text", help: "Buttons on hover and small link text", group: "Buttons & links", default: "#1D4ED8" },
  { key: "royalInk", label: "Headings", help: "Heading text on light backgrounds", group: "Text", default: "#0A1A5C" },
  { key: "ink", label: "Body text", help: "Paragraph text", group: "Text", default: "#1A1F2B" },
  { key: "inkMuted", label: "Muted text", help: "Secondary text, captions", group: "Text", default: "#5B6474" },
  { key: "surface", label: "Soft background", help: "Light panels and cards", group: "Backgrounds", default: "#F4F7FE" },
  { key: "mist", label: "Band background", help: "Light blue bands between sections", group: "Backgrounds", default: "#EEF3FD" },
  { key: "royalTint", label: "Tint", help: "Very light brand tint", group: "Backgrounds", default: "#EEF3FD" },
  { key: "line", label: "Borders", help: "Dividers and input borders", group: "Backgrounds", default: "#E2E6EC" },
];

export const cssVar = (k: TokenKey) => `--c-${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`;

/** Tailwind colour value that follows the CSS variable and still supports opacity (bg-royal/50). */
export const tw = (k: TokenKey) => `rgb(var(${cssVar(k)}) / <alpha-value>)`;

export const HEX_RE = /^#(?:[0-9a-fA-F]{3}){1,2}$/;

function rgbTriplet(hex: string): string {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** Curated fonts. "system" = the device's own font (current default, fastest). Others load from Google Fonts. */
export const FONTS: { id: string; label: string; stack: string; google?: string }[] = [
  { id: "system", label: "System default (Segoe UI / San Francisco / Roboto)", stack: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' },
  { id: "inter", label: "Inter", stack: '"Inter", system-ui, sans-serif', google: "Inter:wght@400;500;600;700;800" },
  { id: "poppins", label: "Poppins", stack: '"Poppins", system-ui, sans-serif', google: "Poppins:wght@400;500;600;700;800" },
  { id: "montserrat", label: "Montserrat", stack: '"Montserrat", system-ui, sans-serif', google: "Montserrat:wght@400;500;600;700;800" },
  { id: "roboto", label: "Roboto", stack: '"Roboto", system-ui, sans-serif', google: "Roboto:wght@400;500;700;900" },
  { id: "open-sans", label: "Open Sans", stack: '"Open Sans", system-ui, sans-serif', google: "Open+Sans:wght@400;600;700;800" },
  { id: "lato", label: "Lato", stack: '"Lato", system-ui, sans-serif', google: "Lato:wght@400;700;900" },
  { id: "nunito-sans", label: "Nunito Sans", stack: '"Nunito Sans", system-ui, sans-serif', google: "Nunito+Sans:wght@400;600;700;800" },
  { id: "barlow", label: "Barlow (industrial)", stack: '"Barlow", system-ui, sans-serif', google: "Barlow:wght@400;500;600;700;800" },
  { id: "oswald", label: "Oswald (condensed headings)", stack: '"Oswald", "Arial Narrow", sans-serif', google: "Oswald:wght@400;500;600;700" },
  { id: "raleway", label: "Raleway", stack: '"Raleway", system-ui, sans-serif', google: "Raleway:wght@400;600;700;800" },
  { id: "merriweather", label: "Merriweather (serif)", stack: '"Merriweather", Georgia, serif', google: "Merriweather:wght@400;700;900" },
];

export const BUTTON_SHAPES = [
  { id: "pill", label: "Pill (fully rounded)", radius: "9999px" },
  { id: "rounded", label: "Rounded", radius: "12px" },
  { id: "soft", label: "Slightly rounded", radius: "6px" },
  { id: "square", label: "Square", radius: "0px" },
] as const;

export type Theme = {
  tokens?: Partial<Record<TokenKey, string>>;
  headingFont?: string;
  bodyFont?: string;
  buttonShape?: string;
  // Legacy keys from the first settings screen (still honoured).
  brandColor?: string;
  brandColorDark?: string;
  accentColor?: string;
};

/** Resolved token values (defaults ← legacy keys ← saved tokens), only valid HEX accepted. */
export function resolveTokens(theme: Theme | undefined): Record<TokenKey, string> {
  const out = Object.fromEntries(TOKENS.map((t) => [t.key, t.default])) as Record<TokenKey, string>;
  const set = (k: TokenKey, v: unknown) => {
    if (typeof v === "string" && HEX_RE.test(v.trim())) out[k] = v.trim();
  };
  for (const [k, v] of Object.entries(theme?.tokens ?? {})) if (k in out) set(k as TokenKey, v);
  return out;
}

const fontById = (id: string | undefined) => FONTS.find((f) => f.id === id || f.label === id) ?? FONTS[0];

/** The <style> body injected in <head>: CSS variables for colours, fonts and button radius. */
export function themeCss(theme: Theme | undefined): string {
  const t = resolveTokens(theme);
  const vars = TOKENS.map((d) => `${cssVar(d.key)}:${rgbTriplet(t[d.key])}`);
  vars.push(`--font-heading:${fontById(theme?.headingFont).stack}`);
  vars.push(`--font-body:${fontById(theme?.bodyFont).stack}`);
  const shape = BUTTON_SHAPES.find((b) => b.id === theme?.buttonShape);
  if (shape) vars.push(`--btn-radius:${shape.radius}`);
  return `html:root{${vars.join(";")}}`;
}

/** Google Fonts stylesheet URL for the chosen fonts, or null when only system fonts are used. */
export function googleFontsUrl(theme: Theme | undefined): string | null {
  const fams = Array.from(new Set([fontById(theme?.headingFont), fontById(theme?.bodyFont)].map((f) => f.google).filter(Boolean)));
  return fams.length ? `https://fonts.googleapis.com/css2?${fams.map((f) => `family=${f}`).join("&")}&display=swap` : null;
}

