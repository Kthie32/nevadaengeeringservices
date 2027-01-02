import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/content/site";
import { currentContent } from "@/content/live";
import { SITE_URL } from "@/lib/config";
import { googleFontsUrl, resolveTokens, themeCss, type Theme } from "@/lib/theme";
import { ensureContent } from "@/server/content/live";

/*
 * Root layout, shared by the public website ((site)/layout.tsx adds its header and footer) and the admin
 * (admin/layout.tsx). It holds only the document shell and the brand design tokens.
 *
 * Typography & colours are design tokens (lib/theme.ts) set in Admin → Settings → Branding & identity.
 * Default font = the device's own system font (no web-font download). Choosing a Google font there
 * adds its stylesheet below.
 */

type Brand = { favicon?: string; appleIcon?: string };
const DEFAULT_FAVICON = "/images/brand/favicon.png";
const DEFAULT_APPLE_ICON = "/images/brand/apple-icon.png";

export async function generateMetadata(): Promise<Metadata> {
  await ensureContent();
  const brand = site as typeof site & Brand;
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: site.name,
    authors: [{ name: site.name }],
    formatDetection: { telephone: true, email: true, address: true },
    robots: { index: true, follow: true },
    icons: { icon: brand.favicon || DEFAULT_FAVICON, apple: brand.appleIcon || brand.favicon || DEFAULT_APPLE_ICON },
  };
}

export async function generateViewport(): Promise<Viewport> {
  await ensureContent();
  const t = resolveTokens((currentContent().settings as { theme?: Theme }).theme);
  return { themeColor: t.royalDark, width: "device-width", initialScale: 1 };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Load the latest PUBLISHED content (Firebase) before anything renders — see server/content/live.ts.
  await ensureContent();
  const theme = (currentContent().settings as { theme?: Theme }).theme;
  const fontsHref = googleFontsUrl(theme);
  return (
    <html lang="en-UG">
      <head>
        {/* Brand design tokens (colours, fonts) — admin-editable, defaults = original palette. */}
        <style id="brand-tokens" dangerouslySetInnerHTML={{ __html: themeCss(theme) }} />
        {fontsHref ? (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
            <link rel="stylesheet" href={fontsHref} />
          </>
        ) : null}
      </head>
      <body>{children}</body>
    </html>
  );
}
