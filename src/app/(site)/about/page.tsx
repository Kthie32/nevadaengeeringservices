import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/shared/Icon";
import { CountUp } from "@/components/shared/CountUp";
import { JsonLd } from "@/components/shared/JsonLd";
import { LifecycleWheel } from "@/components/about/LifecycleWheel";
import { CtaBand } from "@/components/shared/sections";
import { TeamCircles } from "@/components/shared/TeamCircles";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { products } from "@/content/products";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { site } from "@/content/site";
import { team } from "@/content/team";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { ensureContent } from "@/server/content/live";
import { SystemPage } from "@/components/cms/SystemPage";

/**
 * ABOUT — layout from the "SkyStructure · High-End Infrastructure & Engineering" template, in the
 * site-wide royal palette: dark photo hero with serif headline → three overlapping panels
 * (About Us / Our Expertise / Recent Projects) → "Company Overview" with stat boxes + photo →
 * lifecycle wheel → mission & values → credentials → team → CTA.
 * Stats are real counts from the site content (services, product lines, directors) — nothing invented.
 */

export const metadata = pageMetadata({
  title: "About Nevada Engineering Services and Supplies Ltd",
  description:
    "Nevada Engineering Services and Supplies Ltd is a Ugandan engineering services and supplies company based in Bweyogerere, Wakiso, serving clients across Uganda.",
  path: "/about",
  image: "/images/about/nevada-engineering-team-uniform.webp",
});

const expertise = [
  { icon: "wrench", title: "Engineering Services", text: site.about.pillars[0].text },
  { icon: "box", title: "Industrial Supplies", text: site.about.pillars[1].text },
  { icon: "layers", title: "Project Solutions", text: site.about.pillars[2].text },
  { icon: "shield", title: "Workplace Safety", text: "PPE and safety supplies for every site." },
];

export default async function AboutPage() {
  await ensureContent();
  return <SystemPage pageKey="about" blocks={{ body: <Body /> }} />;
}

/** The built-in page content (one block in the admin page layout). */
function Body() {
  const recent = projects.filter((p) => p.featured).slice(0, 2);
  const overviewStats = [
    { value: services.length, label: "Specialist services" },
    { value: products.length, label: "Product lines supplied" },
    { value: team.length, label: "Directors leading the team" },
  ];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "About", path: "/about" }])} />

      {/* ───────── HERO ───────── */}
      <section aria-labelledby="about-h1" className="relative isolate overflow-hidden bg-royal-deep pb-40 text-white lg:pb-56">
        <Image src="/images/about/nevada-engineering-team-uniform.webp" alt="" aria-hidden="true" fill priority sizes="100vw" className="-z-20 object-cover object-[center_30%]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-royal-deep via-royal-deep/85 to-royal-dark/40" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-royal-deep to-transparent" />
        <div className="container pt-10 lg:pt-14">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-white/70">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-white hover:underline">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">About</li>
            </ol>
          </nav>
          <p className="heading-eyebrow heading-on-dark">About Us</p>
          <h1 id="about-h1" className="heading-page mt-3 max-w-3xl">
            Building a Stronger, Smarter Uganda
          </h1>
          <p className="mt-5 text-xl text-white/85">{site.taglineSentence}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="#overview" className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 font-heading font-semibold text-on-accent shadow-[0_10px_24px_rgb(var(--c-royal-bright)/0.45)] hover:bg-accent-hover">
              Learn More <Icon name="arrowRight" size={18} />
            </Link>
            <Link href="#team" className="inline-flex h-12 items-center rounded-full border-[1.5px] border-white/70 px-7 font-heading font-semibold text-white hover:bg-white hover:text-royal-deep">
              Meet the Team
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── THREE OVERLAPPING PANELS ───────── */}
      <section aria-label="At a glance" className="relative z-10 -mt-28 lg:-mt-40">
        <div className="container grid gap-5 lg:grid-cols-[1fr_1.15fr_1fr]">
          {/* About Us */}
          <article className="relative isolate flex min-h-[360px] flex-col justify-between overflow-hidden rounded-[22px] p-7 text-white shadow-[0_24px_50px_rgba(10,31,107,0.35)]">
            <Image src="/images/about/engineers-reviewing-technical-drawings.webp" alt="" aria-hidden="true" fill sizes="(min-width: 1024px) 380px, 100vw" className="-z-20 object-cover" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-royal-deep/95 via-royal-deep/80 to-royal-dark/60" />
            <div>
              <h2 className="heading-section">About Us</h2>
              <p className="mt-4 text-white/85">{site.about.whoWeAre[0]}</p>
            </div>
            <ul className="mt-6 space-y-2 text-sm">
              {site.about.highlights.slice(0, 4).map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <Icon name="check" size={16} className="text-royal-sky" /> {h}
                </li>
              ))}
            </ul>
          </article>

          {/* Our Expertise */}
          <article className="rounded-[22px] bg-gradient-to-br from-royal-dark via-royal to-royal-bright p-7 text-white shadow-[0_24px_50px_rgb(var(--c-royal)/0.4)]">
            <h2 className="heading-section">Our Expertise</h2>
            <ul className="mt-6 grid grid-cols-2 divide-white/15 overflow-hidden rounded-2xl border border-white/15">
              {expertise.map((e, i) => (
                <li key={e.title} className={`p-5 ${i % 2 === 0 ? "border-r border-white/15" : ""} ${i < 2 ? "border-b border-white/15" : ""}`}>
                  <Icon name={e.icon} size={20} className="text-royal-sky" />
                  <h3 className="mt-3 font-heading text-xl font-bold leading-tight">{e.title}</h3>
                  <p className="mt-1 text-sm text-white/80">{e.text}</p>
                </li>
              ))}
            </ul>
          </article>

          {/* Recent Projects */}
          <article className="rounded-[22px] bg-royal-deep p-7 text-white shadow-[0_24px_50px_rgba(10,31,107,0.35)]">
            <div className="flex items-center justify-between">
              <h2 className="heading-section">Recent Projects</h2>
              <Link href="/projects" className="text-sm font-semibold text-royal-sky hover:underline">
                View all
              </Link>
            </div>
            <ul className="mt-6 space-y-4">
              {recent.map((p) => (
                <li key={p.slug}>
                  <Link href={`/projects?service=${p.service}`} className="group block overflow-hidden rounded-2xl ring-1 ring-white/10">
                    <div className="relative aspect-[16/8]">
                      <Image src={p.images[0].src} alt={p.images[0].alt} fill sizes="(min-width: 1024px) 340px, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    <p className="bg-royal-dark/90 px-4 py-3 font-heading font-semibold group-hover:text-royal-sky">{p.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* ───────── COMPANY OVERVIEW ───────── */}
      <section id="overview" aria-labelledby="overview-heading" className="scroll-mt-24 bg-white pb-4 pt-10 lg:pb-6 lg:pt-10">
        <div className="container grid items-center gap-8 lg:grid-cols-2">
          <div>
            <h2 id="overview-heading" className="heading-section text-royal-ink">
              Company Overview
            </h2>
            <div className="mt-5 space-y-4 text-lg text-ink-muted">
              {site.about.whoWeAre.slice(1).map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <dl className="mt-8 grid grid-cols-3 gap-3">
              {overviewStats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse rounded-2xl border border-royal/15 bg-gradient-to-b from-white to-royal-tint p-4 text-center shadow-[0_10px_24px_rgba(10,31,107,0.06)]">
                  <dt className="mt-1 text-xs leading-snug text-ink-muted sm:text-sm">{s.label}</dt>
                  <dd className="font-display text-[34px] font-semibold text-royal-bright sm:text-[42px]">
                    <CountUp value={s.value} />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-ink-muted">{site.about.whatWeDo}</p>
          </div>
          <div className="relative">
            <div aria-hidden="true" className="absolute -inset-4 -z-10 rounded-[30px] bg-gradient-to-br from-royal-bright/20 to-transparent" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] shadow-[0_24px_50px_rgba(10,31,107,0.2)]">
              <Image src="/images/services/industrial-technical-consultancy.webp" alt="Three Nevada Engineering engineers in branded uniforms reviewing drawings and parts at a desk" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* ───────── LIFECYCLE WHEEL — "From enquiry to handover" (8 stages, each linked to its service) ───────── */}
      <LifecycleWheel />

      {/* ───────── MISSION + VALUES ───────── */}
      <section aria-labelledby="mission-heading" className="bg-surface py-16 lg:py-20">
        <div className="container">
          <div className="rounded-xl bg-royal-deep p-8 text-white shadow-[0_20px_44px_rgba(10,31,107,0.3)] lg:p-10">
            <div className="grid gap-8 lg:grid-cols-2">
              <div>
                <Icon name="award" size={22} className="text-royal-sky" />
                <h2 id="mission-heading" className="heading-sub mt-4">Our Mission</h2>
                <p className="mt-3 text-body-lg text-white/90">{site.about.mission}</p>
              </div>
              <div className="lg:border-l lg:border-white/15 lg:pl-8">
                <Icon name="eye" size={22} className="text-royal-sky" />
                <h3 className="heading-sub mt-4">Our Vision</h3>
                <p className="mt-3 text-body-lg text-white/90">{site.about.vision}</p>
              </div>
            </div>
            <ul className="mt-8 flex flex-wrap gap-2 border-t border-white/15 pt-6">
              {site.about.values.map((v) => (
                <li key={v} className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-white ring-1 ring-white/20">
                  {v}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───────── WHY CHOOSE US? (moved here from the home page) ───────── */}
      <WhyChooseUs />

      {/* ───────── CREDENTIALS (⚠ SAMPLE data in src/content/data/site.json → about.credentials) ───────── */}
      <section aria-labelledby="credentials-heading" className="bg-white py-16 lg:py-20">
        <div className="container">
          <h2 id="credentials-heading" className="heading-section text-royal-ink">
            Registration, Certifications & Memberships
          </h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {site.about.credentials.map((c) => (
              <li key={c.title} className="rounded-[22px] border border-royal/10 bg-gradient-to-b from-white to-royal-tint p-6 shadow-[0_12px_30px_rgba(10,31,107,0.08)]">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-royal-light via-royal-bright to-royal-dark text-white">
                  <Icon name={c.icon} size={18} />
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold text-royal-ink">{c.title}</h3>
                <p className="mt-1 text-sm text-ink-muted">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── TEAM — circle portraits (same design as /team) ───────── */}
      <section id="team" aria-labelledby="team-heading" className="scroll-mt-24 bg-[#F7F9FD] py-16 lg:py-20">
        <div className="container">
          <TeamCircles cta />
        </div>
      </section>

      <CtaBand title={site.about.closing.title} text={site.about.closing.text} />
    </>
  );
}
