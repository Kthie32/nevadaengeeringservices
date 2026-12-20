import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { CtaBand, Faq } from "@/components/sections";
import { productCategories } from "@/content/products";
import { projects } from "@/content/projects";
import { getService, services } from "@/content/services";
import { site } from "@/content/site";
import { whatsappLink } from "@/lib/config";
import { pageMetadata, serviceJsonLd } from "@/lib/seo";
import { ensureContent } from "@/lib/liveContent";

/**
 * SERVICE DETAIL — layout from the "Tendances UI/UX" corporate template, in the royal palette:
 * full-bleed photo hero (uppercase title, rule, pill CTA) → overlapping process strip with one
 * highlighted blue card → "Why choose us?" with offset-framed photo → light band with intro +
 * two project cards → navy "What we do" band with bordered scope cards → FAQ → other services → CTA.
 */

type Params = { params: { slug: string } };

export const dynamicParams = true; // new items published in the admin work without a rebuild

export async function generateStaticParams() {
  await ensureContent();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Params) {
  await ensureContent();
  const s = getService(params.slug);
  if (!s) return {};
  return pageMetadata({
    title: s.metaTitle,
    description: s.metaDescription,
    path: `/services/${s.slug}`,
    image: s.image.src,
    imageAlt: s.image.alt,
  });
}

const stepIcons = ["consult", "design", "wrench", "headset"];

export default async function ServicePage({ params }: Params) {
  await ensureContent();
  const service = getService(params.slug);
  if (!service) notFound();

  const own = projects.filter((p) => p.service === service.slug);
  const related = own.slice(0, 3); // only this service's own projects — never unrelated ones
  const steps = service.process ?? site.process.map((p, i) => ({ ...p, icon: stepIcons[i % stepIcons.length] }));
  const whyImage = service.image; // offering photos already appear in "What We Offer"
  const category = productCategories.find((c) => c.slug === service.relatedProductCategory);
  const others = services.filter((s) => s.slug !== service.slug);
  const waMessage = `Hello Nevada Engineering, I would like to enquire about ${service.title}.`;

  return (
    <>
      <JsonLd data={serviceJsonLd(service)} />

      {/* ───────── 1. HERO ───────── */}
      <section aria-labelledby="service-h1" className="relative isolate overflow-hidden bg-royal-deep text-white">
        <Image src={service.image.src} alt={service.image.alt} fill priority sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-royal-deep via-royal-deep/85 to-royal-dark/40" />
        <div className="container pb-40 pt-10 lg:pb-48 lg:pt-10">
          <nav aria-label="Breadcrumb" className="mb-7 text-sm text-white/70">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/services" className="hover:text-white hover:underline">
                  Services
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">
                {service.shortTitle}
              </li>
            </ol>
          </nav>
          <h1 id="service-h1" className="max-w-3xl font-heading text-[2.6rem] md:text-6xl xl:text-7xl font-bold uppercase leading-[1.05] tracking-wide">
            {service.title}
          </h1>
          <span aria-hidden="true" className="mt-6 block h-1 w-14 bg-royal-bright" />
          <p className="mt-6 max-w-xl text-lg text-white/85">{service.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/quote?service=${service.slug}`}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 font-heading text-sm font-bold uppercase tracking-wider text-royal-deep shadow-card hover:bg-royal-tint"
            >
              Request a Quote
            </Link>
            <a
              href={whatsappLink(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-whatsapp px-6 font-heading text-sm font-bold uppercase tracking-wider text-white hover:bg-whatsapp-hover"
            >
              <Icon name="whatsapp" size={18} /> WhatsApp<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>

      {/* ───────── 2. OVERLAPPING PROCESS STRIP ───────── */}
      <section aria-labelledby="process-heading" className="relative z-10 -mt-28 lg:-mt-32">
        <div className="container">
          <h2 id="process-heading" className="sr-only">
            How we work
          </h2>
          <ol className="grid overflow-visible rounded-[6px] bg-white shadow-header sm:grid-cols-2 lg:grid-cols-5 lg:items-stretch">
            {steps.map((step, i) => (
              <li key={step.title} className="relative flex flex-col items-center px-6 py-8 text-center lg:py-10">
                {i > 0 ? <span aria-hidden="true" className="absolute left-0 top-1/2 hidden h-24 w-px -translate-y-1/2 bg-line lg:block" /> : null}
                <Icon name={step.icon ?? stepIcons[i % stepIcons.length]} size={36} className="text-royal-ink" />
                <h3 className="mt-4 font-heading text-[15px] font-bold uppercase leading-tight tracking-wide text-royal-ink">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.title}
                </h3>
                <p className="mt-1 text-sm text-ink-muted">{step.text}</p>
              </li>
            ))}
            <li className="relative sm:col-span-2 lg:col-span-1">
              <Link
                href={`/quote?service=${service.slug}`}
                className="group flex h-full flex-col items-center justify-center bg-gradient-to-b from-royal-light to-royal-dark px-6 py-10 text-center text-white shadow-[0_20px_40px_rgba(10,31,107,0.35)] lg:-my-6 lg:rounded-[6px] lg:py-10"
              >
                <Icon name={service.icon} size={38} />
                <span className="mt-4 font-heading text-[15px] font-bold uppercase leading-tight tracking-wide">Get Started</span>
                <span className="mt-1 text-sm text-white/85">Get a clear quotation</span>
                <span className="mt-5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-royal-deep transition-transform group-hover:translate-x-1">
                  <Icon name="arrowRight" size={16} />
                </span>
              </Link>
            </li>
          </ol>
        </div>
      </section>

      {/* ───────── 3. WHY CHOOSE US ───────── */}
      <section aria-labelledby="why-heading" className="bg-white py-10 lg:py-14">
        <div className="container">
          <h2 id="why-heading" className="text-center font-heading text-3xl md:text-4xl font-bold uppercase tracking-wide text-royal-ink leading-[1.1]">
            Why Choose Us?
          </h2>
          <ul className="relative mx-auto mt-8 grid max-w-xl grid-cols-3 text-center">
            <span aria-hidden="true" className="absolute inset-x-[16%] bottom-[5px] h-px bg-line" />
            {site.about.pillars.map((p, i) => (
              <li key={p.title} className="relative flex flex-col items-center">
                <span className="text-sm font-semibold text-royal-ink">{p.title}</span>
                <span
                  aria-hidden="true"
                  className={`relative mt-4 block h-3 w-3 rounded-full ${i === 1 ? "bg-royal-bright ring-4 ring-royal-bright/20" : "bg-[#C9D2E3]"}`}
                />
              </li>
            ))}
          </ul>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
            <div className="relative mx-4 sm:mx-10 lg:mx-0 lg:ml-12">
              <span aria-hidden="true" className="absolute -left-6 -top-6 h-[70%] w-[40%] rounded-[6px] bg-royal-bright sm:-left-10 sm:-top-8" />
              <span aria-hidden="true" className="absolute -left-3 top-6 h-[80%] w-[30%] rounded-[6px] bg-royal-ink sm:-left-5" />
              <span
                aria-hidden="true"
                className="absolute -bottom-6 -left-12 hidden h-40 w-24 opacity-70 sm:block"
                style={{ backgroundImage: "radial-gradient(#1F45C4 1.2px, transparent 1.2px)", backgroundSize: "12px 12px" }}
              />
              <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] shadow-header">
                <Image src={whyImage.src} alt={whyImage.alt} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
              </div>
            </div>
            <div className="space-y-5 text-[17px] leading-relaxed text-ink-muted">
              <p>{service.intro}</p>
              <p>
                We serve{" "}
                {service.industries.map((ind, i) => (
                  <span key={ind}>
                    <strong className="font-semibold text-royal-ink">{ind.toLowerCase()}</strong>
                    {i < service.industries.length - 2 ? ", " : i === service.industries.length - 2 ? " and " : "."}
                  </span>
                ))}
              </p>
              <p>One team handles your request from first enquiry and quotation through to delivery and after-sales support.</p>
              {category ? (
                <Link href={`/products?category=${category.slug}`} className="inline-flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider text-royal-bright hover:underline">
                  Browse {category.name} <Icon name="arrowRight" size={16} />
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* ───────── 4. LIGHT BAND: WHAT WE OFFER (+ this service's own projects) ───────── */}
      <section aria-labelledby="offer-heading" className="bg-surface py-10 lg:py-12">
        <div className="container grid gap-8 lg:grid-cols-[300px_1fr] lg:items-center lg:gap-10">
          <div>
            <p className="font-heading text-eyebrow font-semibold uppercase text-royal-bright">{service.shortTitle}</p>
            <h2 id="offer-heading" className="mt-2 font-heading text-3xl md:text-4xl font-bold leading-tight text-royal-ink">
              What We Offer
            </h2>
            <span aria-hidden="true" className="mt-5 block h-1 w-12 bg-royal-bright" />
            <p className="mt-5 max-w-sm text-ink-muted">{service.summary}</p>
            {category ? (
              <Link href={`/products?category=${category.slug}`} className="mt-6 inline-flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider text-royal-bright hover:underline">
                See products <Icon name="arrowRight" size={16} />
              </Link>
            ) : (
              <Link href={`/quote?service=${service.slug}`} className="mt-6 inline-flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider text-royal-bright hover:underline">
                Request a quote <Icon name="arrowRight" size={16} />
              </Link>
            )}
          </div>
          <ul className={`grid gap-6 sm:grid-cols-2 ${service.offerings.length === 3 ? "xl:grid-cols-3" : ""}`}>
            {service.offerings.map((o) => (
              <li key={o.title} className="flex">
                <article className="flex w-full flex-col overflow-hidden rounded-[6px] bg-white shadow-card">
                  {o.image ? (
                    <div className="relative aspect-[16/9] overflow-hidden bg-white">
                      <Image src={o.image.src} alt={o.image.alt} fill sizes="(min-width: 1280px) 280px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                    </div>
                  ) : (
                    <div aria-hidden="true" className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-gradient-to-br from-royal-deep via-navy to-royal-light text-white/90">
                      <span
                        className="absolute inset-0 opacity-30"
                        style={{ backgroundImage: "radial-gradient(#7DB4FF 1.2px, transparent 1.2px)", backgroundSize: "14px 14px" }}
                      />
                      <Icon name={o.icon ?? service.icon} size={56} className="relative" />
                    </div>
                  )}
                  <span aria-hidden="true" className="relative z-[1] -mt-6 ml-5 inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-royal-light to-royal-dark text-white shadow-card ring-4 ring-white">
                    <Icon name={o.icon ?? service.icon} size={20} />
                  </span>
                  <div className="flex flex-1 flex-col px-5 pb-6 pt-3">
                    <h3 className="font-heading text-xl font-bold leading-tight text-royal-ink">{o.title}</h3>
                    <p className="mt-2 text-sm text-ink-muted">{o.text}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {related.length > 0 ? (
        <section aria-labelledby="work-heading" className="bg-white py-10 lg:py-12">
          <div className="container">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="work-heading" className="font-heading text-3xl md:text-4xl font-bold leading-tight text-royal-ink">
                Recent {service.shortTitle} Projects
              </h2>
              <Link href={`/projects?service=${service.slug}`} className="inline-flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider text-royal-bright hover:underline">
                See all projects <Icon name="arrowRight" size={16} />
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.slug} className="flex">
                  <article className="group relative flex w-full flex-col overflow-hidden rounded-[6px] bg-white shadow-card transition-shadow hover:shadow-header">
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <Image src={p.images[0].src} alt={p.images[0].alt} fill sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    <span aria-hidden="true" className="relative z-[1] -mt-6 ml-5 inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-royal-light to-royal-dark text-white shadow-card ring-4 ring-white">
                      <Icon name={getService(p.service)?.icon ?? "gear"} size={20} />
                    </span>
                    <div className="flex flex-1 flex-col px-5 pb-6 pt-3">
                      <h3 className="font-heading text-xl font-bold leading-tight text-royal-ink">{p.title}</h3>
                      <p className="mt-2 line-clamp-3 text-sm text-ink-muted">{p.scope}</p>
                    </div>
                    <Link href={`/projects?service=${p.service}`} aria-label={`${p.title} — view related projects`} className="absolute inset-0 z-[2]" />
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ───────── 5. NAVY BAND: WHAT WE DO ───────── */}
      <section aria-labelledby="scope-heading" className="relative isolate overflow-hidden bg-gradient-to-br from-royal-ink via-royal-deep to-navy text-white">
        <span
          aria-hidden="true"
          className="absolute left-0 top-0 -z-10 h-48 w-48 opacity-40"
          style={{ backgroundImage: "radial-gradient(#7DB4FF 1.2px, transparent 1.2px)", backgroundSize: "14px 14px", maskImage: "linear-gradient(135deg, black, transparent)" }}
        />
        <div className="container grid gap-8 py-10 lg:grid-cols-[1fr_2fr] lg:gap-10 lg:py-12">
          <div className="flex flex-col">
            <p className="font-heading text-eyebrow font-semibold uppercase text-royal-sky">What We Do</p>
            <h2 id="scope-heading" className="mt-3 font-heading text-3xl md:text-4xl font-bold leading-snug">
              Clear scope.
              <br />
              Quality work.
              <br />
              Lasting results.
            </h2>
            <span aria-hidden="true" className="mt-5 block h-1 w-12 bg-royal-bright" />
            <Link
              href={`/quote?service=${service.slug}`}
              aria-label={`Request a quote for ${service.title}`}
              className="mt-8 inline-flex h-14 w-14 items-center justify-center rounded-full bg-white text-royal-deep shadow-card transition-transform hover:translate-x-1 lg:mt-auto"
            >
              <Icon name="arrowRight" size={20} />
            </Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {service.scope.map((item) => (
              <li key={item} className="flex items-center gap-4 rounded-[6px] border border-white/25 p-5 transition-colors hover:border-royal-sky/70 hover:bg-white/5">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-royal-light to-royal-bright text-white">
                  <Icon name={service.icon} size={22} />
                </span>
                <span className="text-[15px] font-medium leading-snug text-white/90">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── 6. FAQ ───────── */}
      <section aria-labelledby="faq-heading" className="bg-white py-10 lg:py-12">
        <div className="container grid gap-8 lg:grid-cols-[360px_1fr] lg:gap-10">
          <div>
            <h2 id="faq-heading" className="font-heading text-3xl md:text-4xl font-bold uppercase leading-tight tracking-wide text-royal-ink">
              Frequently Asked Questions
            </h2>
            <span aria-hidden="true" className="mt-5 block h-1 w-12 bg-royal-bright" />
            <p className="mt-5 text-ink-muted">Can&apos;t find your answer? Call or WhatsApp us during working hours.</p>
          </div>
          <Faq items={service.faqs} />
        </div>
      </section>

      {/* ───────── 7. OTHER SERVICES ───────── */}
      <section aria-labelledby="other-services-heading" className="bg-surface py-10">
        <div className="container">
          <h2 id="other-services-heading" className="font-heading text-2xl font-bold uppercase tracking-wide text-royal-ink">
            Other Services
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/services/${s.slug}`}
                  className="group flex h-full items-center gap-4 rounded-[6px] border border-line bg-white p-4 font-medium text-royal-ink transition-colors hover:border-royal-bright"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-royal-tint text-royal transition-colors group-hover:bg-royal-bright group-hover:text-white">
                    <Icon name={s.icon} size={20} />
                  </span>
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand title={`Talk to Us About ${service.shortTitle}`} quoteHref={`/quote?service=${service.slug}`} waMessage={waMessage} />
    </>
  );
}
