import { BrandingEditor } from "@/components/admin/BrandingEditor";
import type { BrandingPayload } from "@/app/admin/branding-actions";
import { readContent } from "@/lib/admin/store";
import { DEFAULT_BODY_FONT, DEFAULT_HEADING_FONT, type Theme } from "@/lib/theme";
import { requireView } from "@/lib/admin/guardPage";

type SiteDoc = { site: { name: string; shortName?: string; tagline?: string; logo: { src: string; alt: string }; footerLogo?: string; favicon?: string; appleIcon?: string } };

export default async function BrandingPage() {
  await requireView("settings.view");
    const [{ site }, settings] = (await Promise.all([readContent("site"), readContent("settings")])) as [SiteDoc, { theme?: Theme }];
  const theme = settings.theme ?? {};
  const initial: BrandingPayload = {
    identity: {
      name: site.name,
      shortName: site.shortName ?? "",
      tagline: site.tagline ?? "",
      logo: { src: site.logo.src, alt: site.logo.alt },
      footerLogo: site.footerLogo ?? "",
      favicon: site.favicon ?? "",
      appleIcon: site.appleIcon ?? "",
    },
    theme: { tokens: theme.tokens ?? {}, headingFont: theme.headingFont && !theme.headingFont.startsWith("System") ? theme.headingFont : DEFAULT_HEADING_FONT, bodyFont: theme.bodyFont && !theme.bodyFont.startsWith("System") ? theme.bodyFont : DEFAULT_BODY_FONT },
  };
  return (
    <div>
      <h2 className="font-heading text-2xl font-bold text-white">Branding &amp; identity</h2>
      <p className="mt-1 text-ad-muted">Logo, favicon, name, brand colours and fonts — applied across the whole website.</p>
      <BrandingEditor initial={initial} />
    </div>
  );
}
