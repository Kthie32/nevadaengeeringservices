import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { contact } from "@/content/contact";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { whatsappLink } from "@/lib/config";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { ensureContent } from "@/lib/liveContent";
import { SystemPage } from "@/components/cms/SystemPage";

/**
 * SERVICES OVERVIEW — numbered-infographic layout ("7 Key Services" poster), in the royal palette:
 * navy hero band with a big numeral + diagonal photo → numbered service cards (4 + 3 + 3), each with
 * a number badge, icon, title, summary and photo → values strip → navy "Looking for reliable solutions?" band.
 */

export const metadata = pageMetadata({
  title: "Engineering Services in Uganda | Nevada Engineering",
  description:
    "Ten engineering services in one team: consultancy, civil works, PPE supply, structural design, welding, solar, electrical, HVAC, installation and maintenance.",
  path: "/services",
});

/** Soft blue tints, cycled across the cards (all within the royal palette). */
const tints = [
  { card: "from-[#E8EFFE] to-white", badge: "from-royal-light to-royal-dark", icon: "text-royal" },
  { card: "from-[#E6F1FF] to-white", badge: "from-accent to-royal-deep", icon: "text-accent" },
  { card: "from-[#ECEFFB] to-white", badge: "from-royal to-navy-dark", icon: "text-navy" },
  { card: "from-[#E9F3FF] to-white", badge: "from-[#4C8DF6] to-royal", icon: "text-royal-light" },
];

function GearMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className={className}>
      <g stroke="currentColor" strokeWidth="3">
        <circle cx="50" cy="50" r="16" />
        <path d="M50 14v10M50 76v10M14 50h10M76 50h10M24.5 24.5l7 7M68.5 68.5l7 7M24.5 75.5l7-7M68.5 31.5l7-7" />
        <circle cx="50" cy="50" r="28" />
      </g>
    </svg>
  );
}

export default async function ServicesPage() {
  await ensureContent();
  return <SystemPage pageKey="services" blocks={{ body: <Body /> }} />;
}

/** The built-in page content (one block in the admin page layout). */
function Body() {
  const total = services.length;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }])} />

      {/* ───────── 1. HERO BAND ───────── */}
      <section aria-labelledby="services-h1" className="relative isolate overflow-hidden bg-gradient-to-br from-royal-deep via-navy to-royal-dark text-white">
        {/* Photo on the right with a bright diagonal edge */}
        <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 hidden w-[46%] bg-royal-bright [clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)] lg:block" />
        <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 hidden w-[45%] overflow-hidden [clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)] lg:block">
          <Image src="/images/services/structural-component-designs.webp" alt="" fill priority sizes="45vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-royal-deep/50 to-transparent" />
        </div>
        <GearMark className="absolute -left-6 top-6 -z-10 w-40 text-white/10" />
        <GearMark className="absolute left-24 top-32 -z-10 hidden w-20 text-white/10 sm:block" />

        <div className="container py-10 lg:py-12">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-white/70">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-white">
                Services
              </li>
            </ol>
          </nav>

          <div className="max-w-2xl lg:max-w-[52%]">
            <h1 id="services-h1" className="flex items-start gap-4 font-heading font-bold sm:gap-6">
              <span aria-hidden="true" className="text-[96px] leading-[0.85] text-royal-sky sm:text-[140px]">
                {total}
              </span>
              <span className="pt-1">
                <span className="sr-only">{total} </span>
                <span className="block text-[34px] leading-tight sm:text-[48px]">Key Services</span>
                <span className="block text-[22px] font-semibold leading-snug sm:text-[30px]">
                  Offered by <span className="text-royal-sky">Nevada Engineering</span>
                </span>
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/85">
              From design to installation and maintenance, we deliver reliable engineering solutions and quality supplies to help your business
              move forward across Uganda.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/quote"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-heading font-semibold text-white shadow-[0_10px_24px_rgba(37,99,235,0.45)] hover:bg-accent-hover"
              >
                Request a Quote <Icon name="arrowRight" size={18} />
              </Link>
              <a
                href="#service-cards"
                className="inline-flex h-12 items-center gap-2 rounded-full border-[1.5px] border-white/70 px-6 font-heading font-semibold text-white hover:bg-white hover:text-royal-deep"
              >
                Explore Services
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 2. NUMBERED SERVICE CARDS ───────── */}
      <section id="service-cards" aria-labelledby="cards-heading" className="scroll-mt-24 bg-surface py-10 lg:py-12">
        <div className="container">
          <h2 id="cards-heading" className="sr-only">
            Our services
          </h2>
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-12">
            {services.map((s, i) => {
              const t = tints[i % tints.length];
              const span = i < 4 ? "lg:col-span-3" : "lg:col-span-4";
              return (
                <li key={s.slug} className={`flex ${span}`}>
                  <article
                    className={`group relative flex w-full flex-col overflow-hidden rounded-[20px] border border-royal/10 bg-gradient-to-b ${t.card} p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(10,31,107,0.15)]`}
                  >
                    <div className="flex items-center gap-4">
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${t.badge} font-heading text-[28px] font-bold text-white shadow-card ring-4 ring-white`}
                      >
                        {i + 1}
                      </span>
                      <Icon name={s.icon} size={34} className={t.icon} />
                    </div>
                    <h3 className="mt-5 font-heading text-2xl font-bold leading-tight text-royal-ink">
                      <span className="sr-only">{i + 1}. </span>
                      {s.title}
                    </h3>
                    <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink-muted">{s.summary}</p>
                    <div className="relative mt-5 aspect-[16/10] overflow-hidden rounded-[14px] bg-white">
                      <Image
                        src={s.image.src}
                        alt={s.image.alt}
                        fill
                        sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <span className="mt-4 inline-flex items-center gap-2 font-heading font-semibold text-royal-bright">
                      Learn more <Icon name="arrowRight" size={16} className="transition-transform group-hover:translate-x-1" />
                    </span>
                    <Link href={`/services/${s.slug}`} aria-label={`${s.title} — learn more`} className="absolute inset-0 z-[1] rounded-[20px]" />
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ───────── 3. VALUES STRIP ───────── */}
      <section aria-labelledby="values-heading" className="bg-white py-10">
        <div className="container">
          <h2 id="values-heading" className="sr-only">
            Why work with us
          </h2>
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {site.hero.features.map((f) => (
              <li key={f.label} className="flex items-center gap-4">
                <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-royal-tint text-royal">
                  <Icon name={f.icon} size={26} />
                </span>
                <span>
                  <span className="block font-heading text-lg font-bold leading-tight text-royal-ink">{f.label}</span>
                  <span className="mt-1 block text-sm text-ink-muted">{f.line}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── 4. CTA BAND ───────── */}
      <section aria-labelledby="services-cta" className="relative isolate overflow-hidden bg-gradient-to-r from-royal-deep via-navy to-royal-dark text-white">
        <span aria-hidden="true" className="absolute right-0 top-0 -z-10 hidden h-3 w-40 bg-royal-bright [clip-path:polygon(8%_0,100%_0,92%_100%,0_100%)] lg:block" />
        <div className="container grid items-center gap-8 py-10 lg:grid-cols-[auto_1fr_auto] lg:py-10">
          <GearMark className="hidden w-24 text-white/80 lg:block" />
          <div className="lg:border-l lg:border-white/25 lg:pl-10">
            <h2 id="services-cta" className="font-heading text-3xl md:text-4xl font-bold leading-tight">
              Looking for Reliable
              <span className="block text-royal-sky">Engineering Solutions?</span>
            </h2>
            <p className="mt-3 max-w-2xl text-white/80">
              <strong className="text-white">{site.name}</strong> provides engineering services and industrial supplies for businesses, industries,
              NGOs and homes across Uganda.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link href="/quote" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white px-6 font-heading font-semibold text-royal-deep hover:bg-royal-tint">
              Request a Quote <Icon name="arrowRight" size={18} />
            </Link>
            <a
              href={`tel:${contact.phones[0].tel}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-white/70 px-6 font-heading font-semibold text-white hover:bg-white/10"
            >
              <Icon name="phone" size={18} /> {contact.phones[0].display}
            </a>
            <a
              href={whatsappLink("Hello Nevada Engineering, I would like to enquire about your services.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-6 font-heading font-semibold text-white hover:bg-whatsapp-hover"
            >
              <Icon name="whatsapp" size={18} /> WhatsApp Us<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
