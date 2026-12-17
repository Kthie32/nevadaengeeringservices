import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { contact } from "@/content/contact";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { PUBLIC_EMAIL, whatsappLink } from "@/lib/config";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

/**
 * SERVICES OVERVIEW — poster-style layout (from the "Leontra Technologies" inspiration image):
 * headline + 3 icon points → circular photo flanked by an "Our Services" panel (1–5) and a numbered
 * card (06–10) with a hexagon badge → 4-value band → contact strip → wave footer with tagline.
 */

export const metadata = pageMetadata({
  title: "Engineering Services in Uganda | Nevada Engineering",
  description:
    "Ten engineering services in one team: consultancy, civil works, PPE supply, structural design, welding, solar, electrical, HVAC, installation and maintenance.",
  path: "/services",
});

const pillarIcons = ["wrench", "box", "layers"];

/** Royal-blue gradient used for circles and panels. */
const blueGrad = "bg-gradient-to-br from-royal-light via-royal to-royal-dark";

function Circuit({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 160" fill="none" aria-hidden="true" className={className}>
      <g stroke="currentColor" strokeWidth="1.5">
        <path d="M0 30h70l20 20h60" />
        <path d="M0 60h50l20 20h90l15-15h40" />
        <path d="M0 95h80l25 25h55" />
        <path d="M0 130h40l15-15h45" />
      </g>
      <g fill="currentColor">
        <circle cx="150" cy="50" r="4" />
        <circle cx="215" cy="65" r="4" />
        <circle cx="160" cy="120" r="4" />
        <circle cx="100" cy="115" r="4" />
      </g>
    </svg>
  );
}

export default function ServicesPage() {
  const left = services.slice(0, 5);
  const right = services.slice(5);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }])} />

      <div className="relative isolate overflow-hidden bg-gradient-to-b from-royal-tint via-white to-royal-tint">
        {/* ── Decorative top waves + circuit lines + dot grid ── */}
        <svg aria-hidden="true" viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-x-0 top-0 -z-10 h-20 w-full text-royal lg:h-28">
          <path d="M0 0h1440v40c-180 50-360 60-540 30S540 20 360 50 120 90 0 60Z" fill="currentColor" opacity=".9" />
          <path d="M0 0h1440v20c-200 60-420 70-620 40S420 30 220 70 60 100 0 80Z" fill="currentColor" opacity=".25" />
        </svg>
        <Circuit className="absolute left-0 top-24 -z-10 hidden w-64 text-royal/20 lg:block" />
        <div
          aria-hidden="true"
          className="absolute right-0 top-[420px] -z-10 hidden h-64 w-64 opacity-60 lg:block"
          style={{ backgroundImage: "radial-gradient(#1F45C4 1.2px, transparent 1.2px)", backgroundSize: "14px 14px", maskImage: "linear-gradient(to left, black, transparent)" }}
        />

        {/* ── 1. Headline + three icon points ── */}
        <section aria-labelledby="services-h1" className="container pb-12 pt-28 lg:pb-16 lg:pt-36">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-muted">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-royal hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-royal">
                Services
              </li>
            </ol>
          </nav>

          <div className="grid gap-12 lg:grid-cols-[1fr_auto_1fr] lg:gap-14">
            <div>
              <h1 id="services-h1" className="font-heading font-bold uppercase leading-[0.95] tracking-tight">
                <span className="block text-[34px] text-navy-dark sm:text-[44px]">Smart</span>
                <span className="block text-[56px] text-royal sm:text-[76px]">Engineering,</span>
                <span className="mt-2 block text-[34px] text-navy-dark sm:text-[44px]">Reliable</span>
                <span className="block text-[56px] text-royal sm:text-[76px]">Solutions.</span>
              </h1>
              <span aria-hidden="true" className="mt-6 block h-1.5 w-16 rounded-full bg-royal" />
              <p className="mt-6 max-w-md text-lg text-ink">
                Engineering, maintenance and quality supplies for businesses, industries and individuals{" "}
                <span className="font-semibold text-royal">across Uganda.</span>
              </p>
              <Link
                href="/quote"
                className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-heading font-semibold text-white hover:bg-accent-hover"
              >
                Request a Quote <Icon name="arrowRight" size={18} />
              </Link>
            </div>

            <span aria-hidden="true" className="hidden w-px self-stretch bg-royal/25 lg:block" />

            <ul className="self-center divide-y divide-dashed divide-royal/30">
              {site.about.pillars.map((p, i) => (
                <li key={p.title} className="flex items-center gap-5 py-5 first:pt-0 last:pb-0">
                  <span className={`inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-white shadow-card ring-4 ring-white ${blueGrad}`}>
                    <Icon name={pillarIcons[i]} size={28} />
                  </span>
                  <div>
                    <h2 className="font-heading text-xl font-bold uppercase text-navy-dark">{p.title}</h2>
                    <p className="text-ink-muted">{p.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 2. Circle photo + "Our Services" panel + numbered card + hexagon badge ── */}
        <section aria-labelledby="our-services-heading" className="container pb-16 lg:pb-20">
          <div className="flex flex-col gap-10 lg:grid lg:grid-cols-[360px_1fr_340px] lg:items-start lg:gap-0">
            {/* Center: circle photo with arc + hexagon badge (first on mobile) */}
            <div className="relative z-0 flex justify-center pb-20 lg:order-2 lg:-mx-24 lg:pb-0">
              <div className="relative aspect-square w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[540px]">
                <span aria-hidden="true" className="absolute -inset-4 rounded-full border-[14px] border-royal border-b-transparent border-r-transparent -rotate-12" />
                <div className={`relative h-full w-full rounded-full p-3 shadow-header ${blueGrad}`}>
                  <div className="relative h-full w-full overflow-hidden rounded-full">
                    <Image
                      src="/images/services/electrical-solar-installation.webp"
                      alt="Two Nevada technicians in hard hats holding a solar panel and testing equipment on a rooftop"
                      fill
                      priority
                      sizes="(min-width: 1024px) 540px, 420px"
                      className="object-cover"
                    />
                    <div aria-hidden="true" className="absolute inset-0 bg-royal-deep/25" />
                  </div>
                </div>
                {/* Hexagon badge */}
                <div className="absolute -bottom-16 left-1/2 w-[220px] -translate-x-1/2 drop-shadow-xl sm:w-[250px] lg:-bottom-10">
                  <div className="bg-white p-1.5 [clip-path:polygon(50%_0,100%_16%,100%_84%,50%_100%,0_84%,0_16%)]">
                    <div className={`flex flex-col items-center px-6 pb-8 pt-7 text-center text-white [clip-path:polygon(50%_0,100%_16%,100%_84%,50%_100%,0_84%,0_16%)] ${blueGrad}`}>
                      <span className="font-heading text-lg font-bold uppercase leading-tight">Ten Services,</span>
                      <span className="whitespace-nowrap font-heading text-[32px] font-bold uppercase leading-none sm:text-[40px]">One Team</span>
                      <span aria-hidden="true" className="mt-3 flex items-center gap-2">
                        <span className="h-0.5 w-6 bg-white/80" />
                        <span className="h-2 w-2 rounded-full bg-white" />
                        <span className="h-0.5 w-6 bg-white/80" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Left: OUR SERVICES (1–5) */}
            <div className="relative z-10 lg:order-1 lg:mt-36">
              <h2
                id="our-services-heading"
                className="relative z-10 ml-6 inline-block rounded-t-2xl border-2 border-b-0 border-royal-light/60 bg-royal-dark px-6 py-3 font-heading text-xl font-bold uppercase text-white"
              >
                Our Services
              </h2>
              <ul className={`-mt-px rounded-[28px] rounded-tl-none p-6 text-white shadow-header ${blueGrad}`}>
                {left.map((s) => (
                  <li key={s.slug} className="border-b border-white/20 last:border-0">
                    <Link href={`/services/${s.slug}`} className="group flex items-center gap-4 py-3">
                      <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-royal shadow-card">
                        <Icon name={s.icon} size={26} />
                      </span>
                      <span className="font-heading text-[17px] font-bold uppercase leading-tight group-hover:underline">{s.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: numbered card (06–10) */}
            <div className="relative z-10 lg:order-3 lg:mt-28">
              <span aria-hidden="true" className={`absolute inset-0 translate-x-3 translate-y-3 rounded-[28px] ${blueGrad}`} />
              <div className="relative rounded-[28px] border-2 border-royal/15 bg-white p-6 shadow-header">
                <h2 className={`inline-block rounded-xl px-6 py-3 font-heading text-xl font-bold uppercase text-white ${blueGrad}`}>More Services</h2>
                <ol className="mt-4">
                  {right.map((s, i) => (
                    <li key={s.slug} className="border-b border-royal/15 last:border-0">
                      <Link href={`/services/${s.slug}`} className="group flex items-center gap-4 py-3">
                        <span className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white ${blueGrad}`}>
                          <Icon name={s.icon} size={26} />
                        </span>
                        <span>
                          <span className="block font-heading text-sm font-bold text-royal">#{String(i + 6).padStart(2, "0")}</span>
                          <span className="block font-heading text-[17px] font-bold uppercase leading-tight text-navy-dark group-hover:underline">{s.title}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* ── 3. Value band ── */}
        <section aria-labelledby="values-heading" className="container pb-8">
          <h2 id="values-heading" className="sr-only">
            Why work with us
          </h2>
          <ul className={`grid gap-8 rounded-[24px] px-6 py-8 text-white shadow-header sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/25 lg:px-4 ${blueGrad}`}>
            {site.hero.features.map((f) => (
              <li key={f.label} className="flex items-center gap-4 lg:px-6">
                <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-white/30 to-white/5 ring-2 ring-white/40">
                  <Icon name={f.icon} size={30} />
                </span>
                <span>
                  <span className="block font-heading text-lg font-bold uppercase leading-tight">{f.label}</span>
                  <span className="mt-1 block text-sm text-white/85">{f.line}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── 4. Contact strip ── */}
        <section aria-labelledby="contact-strip-heading" className="container pb-16 lg:pb-20">
          <h2 id="contact-strip-heading" className="sr-only">
            Contact us
          </h2>
          <ul className="grid gap-6 rounded-[24px] border-2 border-royal/15 bg-white px-6 py-8 shadow-card md:grid-cols-3 md:gap-0 md:divide-x md:divide-royal/20">
            <li className="flex items-center gap-4 md:px-6">
              <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-royal-deep text-white">
                <Icon name="phone" size={24} />
              </span>
              <span>
                <span className="block font-heading text-sm font-bold uppercase text-navy-dark">Phone</span>
                <a href={`tel:${contact.phones[0].tel}`} className="font-heading text-xl font-semibold text-royal hover:underline">
                  {contact.phones[0].display}
                </a>
              </span>
            </li>
            <li className="flex items-center gap-4 md:px-6">
              <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-royal-deep text-white">
                <Icon name="mail" size={24} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-heading text-sm font-bold uppercase text-navy-dark">Email</span>
                <a href={`mailto:${PUBLIC_EMAIL}`} className="block font-heading text-base font-semibold text-royal [overflow-wrap:anywhere] hover:underline xl:text-lg">
                  {PUBLIC_EMAIL}
                </a>
              </span>
            </li>
            <li className="flex items-center gap-4 md:px-6">
              <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-royal-deep text-white">
                <Icon name="whatsapp" size={24} />
              </span>
              <span>
                <span className="block font-heading text-sm font-bold uppercase text-navy-dark">WhatsApp</span>
                <a
                  href={whatsappLink("Hello Nevada Engineering, I would like to enquire about your services.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-heading text-xl font-semibold text-royal hover:underline"
                >
                  Chat with us<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </span>
            </li>
          </ul>
        </section>

        {/* ── 5. Wave footer with tagline ── */}
        <div className="relative">
          <svg aria-hidden="true" viewBox="0 0 1440 80" preserveAspectRatio="none" className="block h-12 w-full text-royal lg:h-16">
            <path d="M0 80V40c240-50 480-50 720-10s480 30 720-10v60Z" fill="currentColor" opacity=".35" />
            <path d="M0 80V55c260-40 500-35 740-5s460 20 700-15v45Z" fill="currentColor" />
          </svg>
          <div className="bg-royal py-6">
            <p className="container flex items-center justify-center gap-4 text-center font-heading text-sm font-semibold uppercase tracking-[0.35em] text-white sm:text-base">
              <span aria-hidden="true" className="hidden h-px w-20 bg-white/60 sm:block" />
              {site.taglineSentence}
              <span aria-hidden="true" className="hidden h-px w-20 bg-white/60 sm:block" />
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
