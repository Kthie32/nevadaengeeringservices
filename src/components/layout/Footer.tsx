import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/shared/Icon";
import { Placeholder } from "@/components/shared/Placeholder";
import { SocialLinks } from "@/components/shared/SocialLinks";
import { contact } from "@/content/contact";
import { footerBottomLinks, footerCompanyLinks } from "@/content/navigation";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { social } from "@/content/social";
import { CURRENT_YEAR, PUBLIC_EMAIL, isPlaceholder, whatsappLink } from "@/lib/config";

export function Footer() {
  return (
    <footer className="bg-navy-dark text-white/80" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="container grid gap-8 py-10 md:grid-cols-2 lg:grid-cols-4 lg:py-14">
        {/* About */}
        <div>
          <Link href="/" className="inline-flex items-center gap-3" aria-label={`${site.name} — home`}>
            <span className="rounded-btn bg-white p-1">
              <Image src={(site as { footerLogo?: string }).footerLogo || site.logo.src} alt="" width={48} height={48} className="h-12 w-12" />
            </span>
            <span className="font-heading text-lg font-bold leading-tight text-white">
              NEVADA ENGINEERING
              <span className="block text-xs font-medium text-white/70">Services and Supplies Ltd</span>
            </span>
          </Link>
          <p className="mt-6 text-sm leading-relaxed">{site.footerAbout}</p>
          <SocialLinks links={social} className="mt-6" itemClassName="bg-white/10 text-white hover:bg-accent hover:text-white" />
        </div>

        {/* Services */}
        <nav aria-labelledby="footer-services">
          <h3 id="footer-services" className="font-heading text-2xl font-bold text-white">
            Services
          </h3>
          <ul className="mt-6 space-y-2 text-sm">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="hover:text-white hover:underline">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Company */}
        <nav aria-labelledby="footer-company">
          <h3 id="footer-company" className="font-heading text-2xl font-bold text-white">
            Company
          </h3>
          <ul className="mt-6 space-y-2 text-sm">
            {footerCompanyLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact */}
        <div>
          <h3 className="font-heading text-2xl font-bold text-white">Contact</h3>
          <ul className="mt-6 space-y-4 text-sm">
            <li className="flex gap-3">
              <Icon name="pin" size={20} className="shrink-0 text-royal-sky" />
              <a href={contact.location.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">
                {contact.location.area}, {contact.location.municipality}, {contact.location.district}
                <span className="sr-only"> (opens Google Maps in a new tab)</span>
              </a>
            </li>
            <li className="flex gap-3">
              <Icon name="phone" size={20} className="shrink-0 text-royal-sky" />
              <span className="flex flex-col">
                {contact.phones.map((p) => (
                  <a key={p.tel} href={`tel:${p.tel}`} className="hover:text-white hover:underline">
                    {p.display}
                  </a>
                ))}
              </span>
            </li>
            <li className="flex gap-3">
              <Icon name="whatsapp" size={20} className="shrink-0 text-royal-sky" />
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hover:text-white hover:underline">
                Chat on WhatsApp
              </a>
            </li>
            <li className="flex gap-3">
              <Icon name="mail" size={20} className="shrink-0 text-royal-sky" />
              <a href={`mailto:${PUBLIC_EMAIL}`} className="break-all hover:text-white hover:underline">
                {PUBLIC_EMAIL}
              </a>
            </li>
            <li className="flex gap-3">
              <Icon name="clock" size={20} className="shrink-0 text-royal-sky" />
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                {contact.hours.map((h) => (
                  <div key={h.days} className="contents">
                    <dt className="text-white">{h.days}</dt>
                    <dd>{h.time}</dd>
                  </div>
                ))}
              </dl>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-col items-start justify-between gap-3 py-6 text-sm sm:flex-row sm:items-center">
          <p>
            © {CURRENT_YEAR} {site.name}. All rights reserved.
          </p>
          {footerBottomLinks.length ? (
            <nav aria-label="Legal">
              <ul className="flex flex-wrap gap-x-5 gap-y-1">
                {footerBottomLinks.map((l) => (
                  <li key={l.href + l.label}>
                    <a href={l.href} className="hover:text-white hover:underline" {...(l.newTab || /^https?:/.test(l.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          {isPlaceholder(site.registrationNumber) ? (
            <Placeholder inline onDark label="REGISTRATION NO." className="py-1" />
          ) : (
            <p>Company Reg. No. {site.registrationNumber}</p>
          )}
        </div>
      </div>
    </footer>
  );
}
