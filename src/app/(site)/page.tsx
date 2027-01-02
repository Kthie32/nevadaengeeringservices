import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { JsonLd } from "@/components/shared/JsonLd";
import { TestimonialsShowcase } from "@/components/home/TestimonialsShowcase";
import { TeamCircles } from "@/components/shared/TeamCircles";
import { HeroBlueprint } from "@/components/home/HeroBlueprint";
import { AboutSolutions } from "@/components/home/AboutSolutions";
import { ProductsShowcase } from "@/components/home/ProductsShowcase";
import { ExcellenceCards } from "@/components/home/ExcellenceCards";
import { GlassCard } from "@/components/home/GlassCard";
import { getService, services } from "@/content/services";
import { DisplayHeading, EyebrowLine, PillOutline, PillPrimary, PillWhatsApp, SECTION_Y } from "@/components/home/HomeParts";
import { productCategories, products } from "@/content/products";
import { projects } from "@/content/projects";
import { site } from "@/content/site";
import { localBusinessJsonLd, pageMetadata } from "@/lib/seo";
import { SystemPage } from "@/components/cms/SystemPage";
import { ensureContent } from "@/server/content/live";

/**
 * HOME PAGE — colours, type and spacing follow the "Refined landing" design (shield navy + industrial
 * gold, Red Hat Display / Radio Canada Big, 64–80px section rhythm). Each block below is a
 * reorderable/hideable section in Admin → Pages → Home.
 */

export const metadata = pageMetadata({
  title: "Engineering Services & Industrial Supplies Uganda | Nevada",
  description:
    "Nevada Engineering: welding and fabrication, solar and electrical, HVAC, machine installation, maintenance, industrial spares and PPE suppliers across Uganda.",
  path: "/",
  imageAlt: site.hero.image.alt,
});

const ICON_TINTS = ["bg-royal-tint text-royal", "bg-gold-tint text-gold-ink"];

export default async function HomePage() {
  await ensureContent();
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const svc = (slug: string, label: string, icon: string) => ({ href: getService(slug) ? `/services/${slug}` : "/services", label, icon });

  return (
    <>
      <JsonLd data={localBusinessJsonLd()} />

      <SystemPage
        pageKey="home"
        blocks={{
          /* 1. HERO — navy blueprint, gold rule, proof strip, photo stage + discipline switch */
          hero: (
            <HeroBlueprint
              eyebrow={site.hero.eyebrow}
              copy={site.hero.copy}
              slides={site.hero.slides}
              stats={[
                { value: services.length, label: "Specialist Services" },
                { value: productCategories.length, label: "Supply Categories" },
                { value: "One", label: "Team, Visit to Handover" },
              ]}
              anchors={[
                svc("electrical-and-solar-supplies-and-installations", "Electrical & Solar PV", "solar"),
                svc("machine-installations-and-commissioning", "Plant & Machine Install", "cog"),
                svc("welding-and-fabrication-works", "Steel & Fabrication", "flame"),
                { href: "/products", label: "PPE & Genuine Spares", icon: "hardHat" },
              ]}
            />
          ),
          /* 2. PRACTICAL. RELIABLE. SAFE. — four reliability cards */
          features: (
            <section aria-labelledby="features-heading" className={`relative isolate overflow-hidden border-b border-line bg-white ${SECTION_Y}`}>
              <div aria-hidden="true" className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full border-[36px] border-royal-tint" />
              <Reveal className="container flex flex-col gap-10">
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                  <div>
                    <EyebrowLine>Built for Reliability</EyebrowLine>
                    <DisplayHeading id="features-heading">Practical. Reliable. Safe.</DisplayHeading>
                  </div>
                  <p className="max-w-md text-body-md text-ink-muted">
                    Engineering services, industrial maintenance, technical consultancy and quality supplies — from one accountable team across Uganda.
                  </p>
                </div>
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {site.hero.features.map((f, i) => (
                    <li key={f.label} data-anim className="animate-fade-up" style={{ animationDelay: `${0.1 + i * 0.1}s` }}>
                      <Link
                        href={f.href}
                        className="group relative flex h-full flex-col gap-3 overflow-hidden rounded-lg border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-royal/30 hover:bg-white hover:shadow-card"
                      >
                        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
                        <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 ${ICON_TINTS[i % 2]}`}>
                          <Icon name={f.icon} size={18} />
                        </span>
                        <h3 className="font-heading text-title-md font-bold text-royal-ink group-hover:underline">{f.label}</h3>
                        <p className="text-body-md text-ink-muted">{f.line}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>
          ),
          /* 3. ABOUT + TAILORED SOLUTIONS — one section */
          about: (
            <AboutSolutions
              eyebrow={site.aboutIntro.eyebrow}
              copy={site.aboutIntro.copy}
              points={site.aboutIntro.points.map((p) => ({ title: p.title, short: p.short, icon: p.icon }))}
            />
          ),
          /* 4. HOW IT WORKS + RECENT PROJECTS — one section */
          process: (
            <section aria-labelledby="process-heading" className={`relative isolate overflow-hidden border-b border-line bg-surface ${SECTION_Y}`}>
              <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-60 [background-image:linear-gradient(to_right,rgb(var(--c-line))_1px,transparent_1px),linear-gradient(to_bottom,rgb(var(--c-line))_1px,transparent_1px)] [background-size:36px_36px] [mask-image:linear-gradient(to_bottom,black,transparent_55%)]" />
              <Reveal className="container flex flex-col gap-10">
                <div>
                  <EyebrowLine>How It Works</EyebrowLine>
                  <DisplayHeading id="process-heading">A Simple Path to a Job Well Done</DisplayHeading>
                </div>
                <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {/* animated connector behind the step numbers (desktop) */}
                  <svg aria-hidden="true" className="pointer-events-none absolute left-[12%] right-[12%] top-[42px] hidden h-1 lg:block" preserveAspectRatio="none" viewBox="0 0 100 2">
                    <line x1="0" y1="1" x2="100" y2="1" style={{ stroke: "rgb(var(--c-accent))" }} strokeWidth="2" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" className="motion-safe-loop animate-dash" />
                  </svg>
                  {site.process.map((step, i) => (
                    <li
                      key={step.title}
                      data-anim
                      className="group relative flex animate-fade-up flex-col gap-3 rounded-lg border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
                      style={{ animationDelay: `${0.1 + i * 0.15}s` }}
                    >
                      <span
                        aria-hidden="true"
                        className={`relative inline-flex h-9 w-9 items-center justify-center rounded-full font-mono text-label-sm ring-4 ring-white transition-transform duration-300 group-hover:scale-110 ${
                          i === site.process.length - 1 ? "bg-accent text-on-accent" : "bg-royal text-white"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h3 className="font-heading text-title-md font-bold text-royal-ink">{step.title}</h3>
                      <p className="text-body-md text-ink-muted">{step.text}</p>
                    </li>
                  ))}
                </ol>

                <div className="flex flex-col gap-8 border-t border-line pt-10">
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div>
                      <EyebrowLine>Our Work</EyebrowLine>
                      <h3 className="heading-section text-royal-ink">Recent Projects</h3>
                      <p className="mt-2 max-w-xl text-body-md text-ink-muted">A selection of fabrication, construction and design work completed by our team.</p>
                    </div>
                    <PillOutline href="/projects" className="self-start md:self-auto">
                      View All Projects
                    </PillOutline>
                  </div>
                  <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {featured.map((p) => (
                      <li key={p.slug} className="flex">
                        <GlassCard
                          href={`/projects/${p.slug}`}
                          linkLabel={`${p.title} — view project`}
                          image={p.images[0]}
                          icon={getService(p.service)?.icon ?? "gear"}
                          title={p.title}
                          text={p.scope}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </section>
          ),
          /* 5. ENGINEERING EXCELLENCE IN ACTION — three cards + "read more" */
          excellence: <ExcellenceCards />,
          /* 6. QUALITY SUPPLIES — linked category list + item orbit */
          products: (
            <ProductsShowcase
              categories={productCategories.map((c) => ({ slug: c.slug, name: c.name, tagline: c.tagline, icon: c.icon, image: c.image }))}
              products={products.map((p) => ({ slug: p.slug, name: p.name, category: p.category, image: p.image }))}
            />
          ),
          /* 7. TEAM */
          team: (
            <section aria-labelledby="team-heading" className={`bg-surface ${SECTION_Y}`}>
              <div className="container">
                <TeamCircles showBio={false} showIntroBox={false} cta />
              </div>
            </section>
          ),
          /* 8. TESTIMONIALS + TRUST */
          testimonials: <TestimonialsShowcase />,
          /* 9. CTA BANNER */
          cta: (
            <section aria-labelledby="cta-heading" className="relative isolate overflow-hidden bg-royal-deep text-white">
              <Image src="/images/services/industrial-spares-consumables.webp" alt="" aria-hidden="true" fill sizes="100vw" className="-z-20 object-cover object-right" />
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-royal-deep via-royal-deep/90 to-royal-deep/40" />
              <div className={`container flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center ${SECTION_Y}`}>
                <div className="max-w-2xl">
                  <EyebrowLine onDark>Start Your Project</EyebrowLine>
                  <h2 id="cta-heading" className="heading-section">
                    Need Reliable Engineering Solutions?
                  </h2>
                  <p className="mt-3 text-body-lg text-white/80">{site.ctaBand.text}</p>
                </div>
                <div className="flex flex-wrap gap-4">
                  <PillPrimary href="/quote">Request a Quote</PillPrimary>
                  <PillWhatsApp label="Talk to Our Team" />
                </div>
              </div>
            </section>
          ),
        }}
      />
    </>
  );
}
