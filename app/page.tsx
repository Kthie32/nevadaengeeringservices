import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { TestimonialsShowcase } from "@/components/home/TestimonialsShowcase";
import { TeamCircles } from "@/components/TeamCircles";
import { HeroSlider } from "@/components/home/HeroSlider";
import { AboutStrategy } from "@/components/home/AboutStrategy";
import { ProductsShowcase } from "@/components/home/ProductsShowcase";
import { ExcellenceCards } from "@/components/home/ExcellenceCards";
import { GlassCard } from "@/components/home/GlassCard";
import { getService } from "@/content/services";
import { ServicesOrbit } from "@/components/home/ServicesOrbit";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { DisplayHeading, EyebrowLine, PillOutline, PillPrimary, PillWhatsApp } from "@/components/home/HomeParts";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { localBusinessJsonLd, pageMetadata } from "@/lib/seo";
import { SystemPage } from "@/components/cms/SystemPage";
import { ensureContent } from "@/lib/liveContent";

/**
 * HOME PAGE — layout modelled on the "NovaMotion Smart Automation" inspiration template:
 * dark diagonal hero → feature band → photo/dark split → image-card grid → 4-step process band →
 * split "resources" band → image CTA banner. Brand orange replaces the template's sky blue.
 */

export const metadata = pageMetadata({
  title: "Engineering Services & Industrial Supplies Uganda | Nevada",
  description:
    "Nevada Engineering: welding and fabrication, solar and electrical, HVAC, machine installation, maintenance, industrial spares and PPE suppliers across Uganda.",
  path: "/",
  imageAlt: site.hero.image.alt,
});


const processIcons = ["consult", "design", "wrench", "headset"];

export default async function HomePage() {
  await ensureContent();
  const featured = projects.filter((p) => p.featured).slice(0, 3);

  return (
    <>
      <JsonLd data={localBusinessJsonLd()} />

      <SystemPage
        pageKey="home"
        blocks={{
          /* 1. HERO — Tool-showroom style: accent bar + 3-line headline, animated photo slider in a curved panel ───────────── */
          hero: (
            <>
          <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden bg-gradient-to-br from-royal-deep via-royal-deep to-royal-dark text-white">
            {/* subtle grid + glow */}
            <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:56px_56px]" />
            <div aria-hidden="true" className="absolute -left-40 top-1/3 -z-10 h-96 w-96 rounded-full bg-royal-bright/30 blur-3xl" />

            <div className="grid lg:min-h-[620px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              {/* Text column (aligned to the container on the left) */}
              <div className="flex items-center px-4 py-10 sm:px-6 lg:py-12 lg:pl-[max(24px,calc((100vw-1200px)/2))] lg:pr-10">
                <div className="max-w-xl">
                  <p data-anim className="mb-5 animate-fade-up font-heading text-eyebrow font-semibold uppercase text-royal-sky">{site.hero.eyebrow}</p>
                  <h1 id="hero-heading" className="border-l-[6px] border-royal-bright pl-5 font-heading text-[2.6rem] md:text-6xl xl:text-7xl font-bold leading-[1.05]">
                    <span data-anim className="block animate-slide-in-left" style={{ animationDelay: "0.05s" }}>Smart Engineering.</span>
                    <span data-anim className="block animate-slide-in-left" style={{ animationDelay: "0.2s" }}>Reliable Solutions.</span>
                    <span data-anim className="block animate-slide-in-left text-royal-sky" style={{ animationDelay: "0.35s" }}>Across Uganda.</span>
                  </h1>
                  <p data-anim className="mt-6 animate-fade-up text-lg text-white/85" style={{ animationDelay: "0.45s" }}>{site.hero.copy}</p>
                  <div data-anim className="mt-8 flex animate-fade-up flex-wrap gap-4" style={{ animationDelay: "0.6s" }}>
                    <Link href="/quote" className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 font-heading font-semibold uppercase tracking-wide text-white shadow-[0_10px_24px_rgba(37,99,235,0.45)] hover:bg-accent-hover">
                      Get Free Quote <Icon name="arrowRight" size={18} />
                    </Link>
                    <Link href="/services" className="inline-flex h-12 items-center rounded-full border-[1.5px] border-white/80 px-7 font-heading font-semibold uppercase tracking-wide text-white hover:bg-white hover:text-royal-deep">
                      Our Services
                    </Link>
                  </div>
                </div>
              </div>

              {/* Image column: curved mask + animated slider */}
              <div className="relative min-h-[340px] sm:min-h-[440px] lg:min-h-0">
                <div aria-hidden="true" className="absolute inset-0 hidden bg-royal/40 lg:block lg:[clip-path:ellipse(100%_125%_at_100%_50%)]" />
                <div className="absolute inset-0 lg:left-[5%] lg:[clip-path:ellipse(100%_125%_at_100%_50%)]">
                  <HeroSlider slides={site.hero.slides} />
                </div>
              </div>
            </div>
          </section>
            </>
          ),
          /* 2. FEATURE BAND — "Built for performance" ───────────── */
          features: (
            <>
          <section aria-labelledby="features-heading" className="border-b border-line bg-surface">
            <div className="container grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.9fr] lg:py-10">
              <div>
                <EyebrowLine>Built for Reliability</EyebrowLine>
                <DisplayHeading id="features-heading">Practical. Reliable. Safe.</DisplayHeading>
                <p className="mt-4 text-ink-muted">Engineering services, industrial maintenance, technical consultancy and quality supplies — from one team, across Uganda.</p>
              </div>
              <ul className="grid grid-cols-2 gap-y-8 lg:grid-cols-4 lg:divide-x lg:divide-line">
                {site.hero.features.map((f) => (
                  <li key={f.label} className="px-4 text-center">
                    <Link href={f.href} className="group block">
                      <Icon name={f.icon} size={32} className="mx-auto text-accent" />
                      <h3 className="mt-3 font-heading text-xl font-bold leading-tight text-navy group-hover:underline">{f.label}</h3>
                      <p className="mt-1 text-sm text-ink-muted">{f.line}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
            </>
          ),
          /* 3. ABOUT — "Engineering Solutions That Keep Your Business Moving" (Sysinn-style) ───────────── */
          about: (
            <>
          <AboutStrategy />
            </>
          ),
          /* 4. SERVICES — "Tailored Solutions" orbit infographic (royal blue) ───────────── */
          servicesOrbit: (
            <>
          <ServicesOrbit />
            </>
          ),
          /* 5. HOW IT WORKS — 4 steps with arrows (restored design) ───────────── */
          process: (
            <>
          <section aria-labelledby="process-heading" className="bg-mist py-10 lg:py-10">
            <div className="container grid items-center gap-8 lg:grid-cols-[1fr_2.6fr]">
              <div>
                <EyebrowLine>How It Works</EyebrowLine>
                <DisplayHeading id="process-heading">A Simple Path to a Job Well Done</DisplayHeading>
              </div>
              <ol className="grid grid-cols-2 gap-8 lg:flex lg:items-start lg:justify-between lg:gap-2">
                {site.process.map((step, i) => (
                  <Fragment key={step.title}>
                    <li className="text-center lg:w-40">
                      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-navy shadow-card ring-1 ring-navy/10">
                        <Icon name={processIcons[i]} size={28} />
                      </span>
                      <h3 className="mt-4 font-heading text-xl font-bold text-navy">
                        {i + 1}. {step.title}
                      </h3>
                      <p className="mt-1 text-sm text-ink-muted">{step.text}</p>
                    </li>
                    {i < site.process.length - 1 ? (
                      <li aria-hidden="true" className="hidden pt-5 text-navy/40 lg:block">
                        <Icon name="arrowRight" size={28} />
                      </li>
                    ) : null}
                  </Fragment>
                ))}
              </ol>
            </div>
          </section>
            </>
          ),
          /* 5b. ENGINEERING EXCELLENCE IN ACTION — original site's six cards (glass-card design) ───────────── */
          excellence: (
            <>
          <ExcellenceCards />
            </>
          ),
          /* 6. RECENT PROJECTS — same frosted-glass cards as "Engineering Excellence in Action" ───────────── */
          projects: (
            <>
          <section aria-labelledby="projects-heading" className="bg-gradient-to-b from-white to-[#F1F6FE] py-10 lg:py-14">
            <div className="container">
              <div className="mb-7 flex flex-col justify-between gap-6 lg:mb-8 lg:flex-row lg:items-end">
                <div className="max-w-xl">
                  <EyebrowLine>Our Work</EyebrowLine>
                  <DisplayHeading id="projects-heading">Recent Projects</DisplayHeading>
                  <p className="mt-4 text-ink-muted">A selection of fabrication, construction and design work completed by our team.</p>
                </div>
                <PillOutline href="/projects" className="self-start lg:self-auto">
                  View All Projects
                </PillOutline>
              </div>
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((p) => (
                  <li key={p.slug} className="flex">
                    <GlassCard
                      href={`/projects?service=${p.service}`}
                      linkLabel={`${p.title} — view related projects`}
                      image={p.images[0]}
                      icon={getService(p.service)?.icon ?? "gear"}
                      title={p.title}
                      text={p.scope}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </section>
            </>
          ),
          /* 7. WHY CHOOSE US? — infographic (from the original site's "Why Choose Nevada?") ───────────── */
          whyChoose: (
            <>
          <WhyChooseUs />
            </>
          ),
          /* 8. PRODUCTS — "Quality Supplies for Every Job" showcase (Leontra-style) ───────────── */
          products: (
            <>
          <ProductsShowcase />
            </>
          ),
          /* 9. TEAM — circle portraits (same design as /team) ───────────── */
          team: (
            <>
          <section aria-labelledby="team-heading" className="bg-[#F7F9FD] py-10 lg:py-14">
            <div className="container">
              <TeamCircles showBio={false} showIntroBox={false} cta />
            </div>
          </section>
            </>
          ),
          /* 10. TESTIMONIALS + TRUST (sample testimonials — replace before launch) ───────────── */
          testimonials: (
            <>
          <TestimonialsShowcase />
            </>
          ),
          /* 11. CTA BANNER — photo background ───────────── */
          cta: (
            <>
          <section aria-labelledby="cta-heading" className="relative isolate overflow-hidden bg-navy-dark text-white">
            <Image src="/images/services/industrial-spares-consumables.webp" alt="" aria-hidden="true" fill sizes="100vw" className="-z-20 object-cover object-right" />
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-dark via-navy-dark/90 to-navy-dark/40" />
            <div className="container flex flex-col items-start justify-between gap-8 py-10 lg:flex-row lg:items-center lg:py-12">
              <div className="max-w-2xl">
                <h2 id="cta-heading" className="font-display text-4xl md:text-5xl xl:text-6xl font-bold leading-[1.1]">
                  Need Reliable Engineering Solutions?
                </h2>
                <p className="mt-4 text-lg text-white/85">{site.ctaBand.text}</p>
              </div>
              <div className="flex flex-wrap gap-4">
                <PillPrimary href="/quote">Request a Quote</PillPrimary>
                <PillWhatsApp label="Talk to Our Team" />
              </div>
            </div>
          </section>
            </>
          ),
        }}
      />
    </>
  );
}
