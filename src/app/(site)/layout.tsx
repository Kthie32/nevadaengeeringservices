import { draftMode } from "next/headers";
import type { ReactNode } from "react";
import { AnnouncementBar } from "@/components/cms/AnnouncementBar";
import { CmsAnimator } from "@/components/cms/CmsAnimator";
import { PreviewBar } from "@/components/cms/PreviewBar";
import { ContactFloat } from "@/components/layout/ContactFloat";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { TopBar } from "@/components/layout/TopBar";
import { SplashHeadings } from "@/components/shared/SplashHeadings";
import { announcement } from "@/content/announcements";
import { contact } from "@/content/contact";
import { headerCta, mainNav, mobileNav } from "@/content/navigation";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { PUBLIC_EMAIL, whatsappLink } from "@/lib/config";
import { ensureContent } from "@/server/content/live";

/** The public website's chrome: announcement bar, top bar, header, footer and floating contact button. */
export default async function SiteLayout({ children }: { children: ReactNode }) {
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
  return (
    <>
      <a href="#main" className="skip-link rounded-btn bg-accent px-4 py-3 font-semibold text-on-accent">
        Skip to main content
      </a>
      {draftMode().isEnabled ? <PreviewBar /> : null}
      {announcement.enabled && announcement.text ? <AnnouncementBar a={announcement} /> : null}
      <TopBar />
      <Header data={headerData} />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <Footer />
      <ContactFloat data={floatData} />
      <SplashHeadings />
      <CmsAnimator />
    </>
  );
}
