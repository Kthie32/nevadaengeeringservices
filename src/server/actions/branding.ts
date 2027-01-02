"use server";

import { revalidatePath } from "next/cache";
import { logActivity, requirePermission } from "@/server/auth/people";
import { readContent, writeContent } from "@/server/content/store";
import { DEFAULT_BODY_FONT, DEFAULT_HEADING_FONT, FONTS, HEX_RE, TOKENS, type Theme, type TokenKey } from "@/lib/theme";

export type BrandingPayload = {
  identity: {
    name: string;
    shortName: string;
    tagline: string;
    logo: { src: string; alt: string };
    footerLogo: string;
    favicon: string;
    appleIcon: string;
  };
  theme: { tokens: Partial<Record<TokenKey, string>>; headingFont: string; bodyFont: string };
};

/** Image paths must be our own uploads/static images or an https URL (e.g. Firebase Storage). */
const SAFE_SRC = /^(\/images\/[\w\-./]+|https:\/\/[\w\-.]+\/[^\s"'<>]*)$/;
const clean = (v: unknown, max: number) => String(v ?? "").replace(/[<>]/g, "").trim().slice(0, max);

export async function saveBranding(json: string): Promise<{ ok: boolean; message: string }> {
  try {
    await requirePermission("settings.manage");
    const p = JSON.parse(json) as BrandingPayload;

    // ── Validate ──
    const name = clean(p.identity?.name, 120);
    if (name.length < 2) return { ok: false, message: "Please enter the website / company name." };
    const imgs = { logo: clean(p.identity?.logo?.src, 500), footerLogo: clean(p.identity?.footerLogo, 500), favicon: clean(p.identity?.favicon, 500), appleIcon: clean(p.identity?.appleIcon, 500) };
    if (!imgs.logo) return { ok: false, message: "The main logo is required." };
    for (const [k, v] of Object.entries(imgs)) if (v && !SAFE_SRC.test(v)) return { ok: false, message: `The ${k} image path is not valid. Upload the image or choose it from the library.` };
    const tokens: Partial<Record<TokenKey, string>> = {};
    for (const t of TOKENS) {
      const v = p.theme?.tokens?.[t.key];
      if (v === undefined || v === "") continue;
      if (!HEX_RE.test(v)) return { ok: false, message: `"${t.label}" must be a HEX colour like #1F45C4.` };
      if (v.toLowerCase() !== t.default.toLowerCase()) tokens[t.key] = v.toUpperCase();
    }
    const fontOk = (id: string) => FONTS.some((f) => f.id === id);
    const headingFont = fontOk(p.theme?.headingFont) ? p.theme.headingFont : DEFAULT_HEADING_FONT;
    const bodyFont = fontOk(p.theme?.bodyFont) ? p.theme.bodyFont : DEFAULT_BODY_FONT;

    // ── Save: identity → site.json, design tokens → settings.json (theme) ──
    const siteDoc = (await readContent("site")) as { site: Record<string, unknown> };
    const prevLogo = (siteDoc.site.logo ?? {}) as Record<string, unknown>;
    siteDoc.site = {
      ...siteDoc.site,
      name,
      shortName: clean(p.identity.shortName, 60) || name,
      tagline: clean(p.identity.tagline, 160),
      logo: { ...prevLogo, src: imgs.logo, alt: clean(p.identity.logo.alt, 200) || `${name} logo` },
      footerLogo: imgs.footerLogo,
      favicon: imgs.favicon,
      appleIcon: imgs.appleIcon,
    };
    const settings = (await readContent("settings")) as { theme?: Theme } & Record<string, unknown>;
    const { brandColor: _a, brandColorDark: _b, accentColor: _c, ...restTheme } = settings.theme ?? {};
    void _a;
    void _b;
    void _c;
    settings.theme = { ...restTheme, tokens, headingFont, bodyFont };

    await writeContent("site", siteDoc, { note: "Branding & identity" });
    await writeContent("settings", settings, { note: "Branding & identity (colours, fonts)" });
    revalidatePath("/", "layout");
    await logActivity("Updated branding & identity", "updated");
    return { ok: true, message: "Branding saved and published — the website now uses it." };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Saving failed." };
  }
}
