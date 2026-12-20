import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { TopBar } from "@/components/layout/TopBar";
import { Footer } from "@/components/layout/Footer";
import { ContactFloat } from "@/components/layout/ContactFloat";
import { SplashHeadings } from "@/components/SplashHeadings";
import { HideOnAdmin } from "@/components/layout/HideOnAdmin";
import { site } from "@/content/site";
import { contact } from "@/content/contact";
import { headerCta, mainNav, mobileNav } from "@/content/navigation";
import { announcement } from "@/content/announcements";
import { draftMode } from "next/headers";
import { CmsAnimator } from "@/components/cms/CmsAnimator";
import { PreviewBar } from "@/components/cms/PreviewBar";
import { AnnouncementBar } from "@/components/cms/AnnouncementBar";
import { services } from "@/content/services";
import { PUBLIC_EMAIL, SITE_URL, whatsappLink } from "@/lib/config";
import { ensureContent } from "@/lib/liveContent";
import { currentContent } from "@/content/live";
import { googleFontsUrl, resolveTokens, themeCss, type Theme } from "@/lib/theme";

/*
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
  // Load the latest PUBLISHED content (Firebase) before anything renders — see lib/liveContent.ts.
  await ensureContent();
  const headerData = {
    mainNav,
    mobileNav,
    cta: headerCta,
    services: services.map((s) => ({ slug: s.slug, title: s.title, icon: s.icon })),
    site,
    contact: { phones: contact.phones },
    whatsappHref: whatsappLink(),
  };
  const floatData = {
    phone: contact.phones[0],
    email: PUBLIC_EMAIL,
    whatsappHref: whatsappLink("Hello Nevada Engineering, I found you on your website and would like to make an enquiry."),
  };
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
      <body>
        <a href="#main" className="skip-link rounded-btn bg-accent px-4 py-3 font-semibold text-on-accent">
          Skip to main content
        </a>
        {draftMode().isEnabled ? <PreviewBar /> : null}
        <HideOnAdmin>
          {announcement.enabled && announcement.text ? <AnnouncementBar a={announcement} /> : null}
          <TopBar />
          <Header data={headerData} />
        </HideOnAdmin>
        <main id="main" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
        <HideOnAdmin>
          <Footer />
          <ContactFloat data={floatData} />
          <SplashHeadings />
        </HideOnAdmin>
        <CmsAnimator />
      </body>
    </html>
  );
}
