import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { TopBar } from "@/components/layout/TopBar";
import { Footer } from "@/components/layout/Footer";
import { ContactFloat } from "@/components/layout/ContactFloat";
import { SplashHeadings } from "@/components/SplashHeadings";
import { HideOnAdmin } from "@/components/layout/HideOnAdmin";
import { site } from "@/content/site";
import { SITE_URL } from "@/lib/config";

/*
 * Typography: the device's own system font (Segoe UI on Windows, San Francisco on Apple, Roboto on
 * Android) — same approach as mindcrescentlabs.com. No web-font files are downloaded, so text shows
 * instantly with no layout shift. The stack is defined once in globals.css (--font-*).
 */

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: site.name,
  authors: [{ name: site.name }],
  formatDetection: { telephone: true, email: true, address: true },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#12315F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-UG">
      <body>
        <a href="#main" className="skip-link rounded-btn bg-accent px-4 py-3 font-semibold text-white">
          Skip to main content
        </a>
        <HideOnAdmin>
          <TopBar />
          <Header />
        </HideOnAdmin>
        <main id="main" tabIndex={-1} className="focus:outline-none">
          {children}
        </main>
        <HideOnAdmin>
          <Footer />
          <ContactFloat />
          <SplashHeadings />
        </HideOnAdmin>
      </body>
    </html>
  );
}
