import Image from "next/image";
import Link from "next/link";
import { ContactDetails } from "@/components/ContactDetails";
import { ContactForm } from "@/components/forms/ContactForm";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { SocialLinks, isRealProfileUrl } from "@/components/SocialLinks";
import { contact } from "@/content/contact";
import { social } from "@/content/social";
import { whatsappLink } from "@/lib/config";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { ensureContent } from "@/lib/liveContent";
import { SystemPage } from "@/components/cms/SystemPage";

/**
 * CONTACT — layout from the "Kassapay · Contact us" inspiration, in the royal palette:
 * photo hero with blue overlay and slanted bottom edge → overlapping two-panel card
 * ("Get in touch" details on a tinted panel + "Send us a message" form) → full-width map.
 */

export const metadata = pageMetadata({
  title: "Contact Nevada Engineering | Bweyogerere, Wakiso",
  description:
    "Contact Nevada Engineering in Bweyogerere, Kira – Wakiso. Call +256 787 827 893, WhatsApp or email us for a quote. Open Mon–Fri 9 AM–9 PM and Sat 9 AM–7 PM.",
  path: "/contact",
});

export default async function ContactPage() {
  await ensureContent();
  return <SystemPage pageKey="contact" blocks={{ body: <Body /> }} />;
}

/** The built-in page content (one block in the admin page layout). */
function Body() {
  const hasSocial = Object.values(social).some(isRealProfileUrl);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }])} />

      {/* ───────── HERO ───────── */}
      <section aria-labelledby="contact-h1" className="relative isolate overflow-hidden bg-royal-deep pb-32 pt-8 text-white lg:pb-36 lg:pt-10">
        <Image src="/images/about/nevada-engineering-team-uniform.webp" alt="" aria-hidden="true" fill priority sizes="100vw" className="-z-20 object-cover object-[center_25%]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-royal-deep/85 via-royal-dark/80 to-royal/75" />
        {/* slanted bottom edge */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-white [clip-path:polygon(0_100%,100%_15%,100%_100%)]" />
        <div className="container text-center">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/75">
            <ol className="flex items-center justify-center gap-2">
              <li>
                <Link href="/" className="hover:text-white hover:underline">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">Contact</li>
            </ol>
          </nav>
          <h1 id="contact-h1" className="font-heading text-[2.4rem] md:text-5xl xl:text-6xl font-bold leading-[1.1]">
            Contact Us
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-white/90">
            Nevada Engineering is ready to provide the right engineering solution for your needs — anywhere in Uganda.
          </p>
        </div>
      </section>

      {/* ───────── TWO-PANEL CARD ───────── */}
      <section aria-label="Contact details and message form" className="relative z-10 -mt-24 pb-10 lg:-mt-28 lg:pb-12">
        <div className="container">
          <div className="grid overflow-hidden rounded-[24px] bg-white shadow-[0_30px_70px_rgba(10,31,107,0.18)] ring-1 ring-royal/10 lg:grid-cols-[0.9fr_1.1fr]">
            {/* Get in touch */}
            <div className="bg-surface p-6 sm:p-8 lg:px-9 lg:py-8">
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-royal-ink leading-[1.1]">Get in touch</h2>
              <p className="mt-2 text-[15px] text-ink-muted">
                Have a question, need a project quote, or require urgent technical support? Call, WhatsApp or email our team — or visit our Bweyogerere office.
              </p>
              <div className="mt-6">
                <ContactDetails compact showWhatsapp={hasSocial} />
              </div>
              <div className="mt-6 border-t border-royal/15 pt-5">
                {hasSocial ? (
                  <>
                    <h3 className="font-heading text-lg font-bold text-royal-ink">Follow our social media</h3>
                    <SocialLinks links={social} className="mt-3" itemClassName="bg-royal-bright text-white hover:bg-royal" />
                  </>
                ) : (
                  <>
                    <h3 className="font-heading text-lg font-bold text-royal-ink">Prefer to chat?</h3>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <a
                        href={whatsappLink()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-whatsapp px-5 font-heading font-semibold text-white hover:bg-whatsapp-hover"
                      >
                        <Icon name="whatsapp" size={18} /> WhatsApp<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                      <Link href="/quote" className="inline-flex h-11 items-center gap-2 rounded-full border-[1.5px] border-royal-bright px-5 font-heading font-semibold text-royal-bright hover:bg-royal-bright hover:text-white">
                        Request a Quote <Icon name="arrowRight" size={16} />
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Send us a message */}
            <div className="p-6 sm:p-8 lg:px-9 lg:py-8">
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-royal-ink leading-[1.1]">Send us a message</h2>
              <p className="mb-5 mt-2 text-[15px] text-ink-muted">We reply during working hours. Fields marked * are required — give an email or a phone number.</p>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* ───────── MAP ───────── */}
      <section aria-labelledby="map-heading" className="bg-surface">
        <h2 id="map-heading" className="sr-only">
          Map of our Bweyogerere office area
        </h2>
        <iframe
          title={`Map showing ${contact.location.short}`}
          src={contact.location.mapsEmbed}
          className="block h-[420px] w-full border-0 grayscale-[20%]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
    </>
  );
}
