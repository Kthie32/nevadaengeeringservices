import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FilterBrowser, FilterBrowserFallback } from "@/components/FilterBrowser";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { Placeholder } from "@/components/Placeholder";
import { projects, type Project } from "@/content/projects";
import { getService, services } from "@/content/services";
import { isPlaceholder } from "@/lib/config";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { ensureContent } from "@/lib/liveContent";
import { SystemPage } from "@/components/cms/SystemPage";

/**
 * PROJECTS — layout from the "Compton · IT Infrastructure Audit" poster, in the royal palette:
 * hero (statement headline with blue highlights + rule + intro, photo with floating checklist panel),
 * "Key Areas We Deliver" icon grid with dividers, filterable project cards, light CTA card with a
 * shield badge and pill button, and a deep-blue service strip.
 */

export const metadata = pageMetadata({
  title: "Engineering Projects in Uganda | Nevada Engineering",
  description:
    "See Nevada Engineering's work in Uganda: steel fabrication, tank stands, steel-frame sheds, plant layout design, machine installation, electrical and HVAC jobs.",
  path: "/projects",
  image: "/images/projects/steel-water-tank-stand.webp",
});

const onSite = [
  { src: "/images/about/nevada-engineering-team-uniform.webp", alt: "Three Nevada Engineering staff in branded blue uniforms standing under the company logo", caption: "The Nevada Engineering team." },
  { src: "/images/services/industrial-technical-consultancy.webp", alt: "Engineers reviewing technical drawings with bearings and a laptop on the desk", caption: "Planning and technical review." },
  { src: "/images/services/electrical-solar-installation.webp", alt: "Technicians holding a solar panel beside testing equipment on a rooftop", caption: "Solar installation and testing." },
  { src: "/images/services/hvac-installation.webp", alt: "Technicians servicing rooftop air-conditioning units", caption: "Rooftop HVAC servicing." },
];

function Meta({ icon, value }: { icon: string; value: string }) {
  if (isPlaceholder(value)) return <Placeholder inline label={value.replace(/^\[|\]$/g, "")} className="px-2 py-0.5 text-xs" />;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-royal-tint px-3 py-1 text-xs font-semibold text-royal">
      <Icon name={icon} size={13} /> {value}
    </span>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const service = getService(project.service);
  const img = project.images[0];
  return (
    <article className="group relative flex h-full w-full flex-col overflow-hidden rounded-[22px] border border-royal/10 bg-white shadow-[0_12px_32px_rgba(10,31,107,0.10)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(10,31,107,0.18)]">
      <figure className="relative">
        <div className="relative aspect-[16/11] overflow-hidden">
          <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-royal-deep/70 via-transparent to-transparent" />
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 font-mono text-xs font-semibold tracking-[0.2em] text-royal-ink backdrop-blur">
            {String(index).padStart(2, "0")}
          </span>
          {service ? (
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-royal-bright px-3 py-1.5 text-xs font-semibold text-white shadow-[0_6px_14px_rgba(37,99,235,0.45)]">
              <Icon name={service.icon} size={14} /> {service.shortTitle}
            </span>
          ) : null}
        </div>
        <figcaption className="sr-only">{img.caption}</figcaption>
      </figure>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-heading text-2xl font-bold leading-tight text-royal-ink">{project.title}</h3>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-muted">{project.scope}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {[project.client, project.location, project.year].every(isPlaceholder) ? (
            <Placeholder inline label="CLIENT · LOCATION · YEAR" className="px-2 py-0.5 text-xs" />
          ) : (
            <>
              <Meta icon="users" value={project.client} />
              <Meta icon="pin" value={project.location} />
              <Meta icon="clock" value={project.year} />
            </>
          )}
        </div>
        {service ? (
          <Link
            href={`/services/${service.slug}`}
            className="mt-5 inline-flex items-center gap-2 border-t border-royal/10 pt-4 font-heading font-semibold text-royal-bright hover:text-royal"
          >
            View {service.shortTitle} service <Icon name="arrowRight" size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}

export default async function ProjectsPage() {
  await ensureContent();
  return <SystemPage pageKey="projects" blocks={{ body: <Body /> }} />;
}

/** The built-in page content (one block in the admin page layout). */
function Body() {
  const cards = projects.map((p, i) => ({ key: p.slug, group: p.service, node: <ProjectCard project={p} index={i + 1} /> }));
  const groups = services.filter((s) => projects.some((p) => p.service === s.slug)).map((s) => ({ slug: s.slug, name: s.shortTitle }));
  const keyAreas = services
    .filter((s) => projects.some((p) => p.service === s.slug))
    .slice(0, 6)
    .map((s) => ({ s, count: projects.filter((p) => p.service === s.slug).length }));
  const GRID = "grid w-full gap-6 sm:grid-cols-2 lg:grid-cols-3";

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }])} />

      {/* ───────── HERO ───────── */}
      <section aria-labelledby="projects-h1" className="relative isolate overflow-hidden bg-gradient-to-br from-surface via-white to-mist">
        <div aria-hidden="true" className="absolute -right-24 top-0 -z-10 hidden h-full w-[52%] lg:block">
          <Image src="/images/services/industrial-domestic-maintenance.webp" alt="" fill priority sizes="52vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/40 to-transparent" />
          <div className="absolute inset-0 bg-royal-deep/10" />
        </div>

        <div className="container relative grid gap-8 py-10 lg:grid-cols-2 lg:py-14">
          <div>
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-muted">
              <ol className="flex items-center gap-2">
                <li>
                  <Link href="/" className="hover:text-royal-bright hover:underline">Home</Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="font-semibold text-royal">Projects</li>
              </ol>
            </nav>
            <p className="font-heading text-sm font-semibold uppercase tracking-[0.2em] text-royal-ink/70">Fabrication · Construction · Design · Installation</p>
            <h1 id="projects-h1" className="mt-4 font-body font-extrabold tracking-tight text-royal-ink">
              <span className="block text-[2.6rem] leading-[1.05] md:text-6xl xl:text-7xl">Our Projects:</span>
              <span className="mt-2 block text-[28px] font-bold leading-tight sm:text-[40px]">
                See <span className="text-royal-bright">Quality Workmanship</span> in <span className="text-royal-bright">Action.</span>
              </span>
            </h1>
            <span aria-hidden="true" className="mt-6 block h-1.5 w-28 rounded-full bg-royal-bright" />
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink">
              Our portfolio of engineering projects, technical installations and industrial solutions — delivered by one team, from first site visit to handover.
            </p>
          </div>

          {/* floating checklist panel (poster: Security / Performance / Compliance / Reliability) */}
          <div className="relative flex items-end justify-center lg:justify-end">
            <div className="relative h-56 w-full overflow-hidden rounded-[22px] lg:hidden">
              <Image src="/images/services/industrial-domestic-maintenance.webp" alt="" fill sizes="100vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-6 right-4 w-64 rounded-2xl border border-white/50 bg-royal-deep/75 p-5 text-white shadow-[0_20px_40px_rgba(10,31,107,0.35)] backdrop-blur-md lg:static lg:mb-6 lg:mr-6">
              <p className="mb-3 flex items-center gap-2 font-heading font-bold">
                <Icon name="shield" size={22} className="text-royal-sky" /> Every project
              </p>
              <ul className="space-y-2 text-sm">
                {["Site assessment", "Clear quotation", "Safe execution", "Handover & support"].map((x) => (
                  <li key={x} className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-royal-sky text-royal-sky">
                      <Icon name="check" size={12} />
                    </span>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── KEY AREAS ───────── */}
      <section aria-labelledby="areas-heading" className="relative z-10 -mt-2 pb-6">
        <div className="container">
          <div className="grid gap-8 rounded-[28px] border border-royal/10 bg-white p-6 shadow-[0_20px_50px_rgba(10,31,107,0.10)] sm:p-10 lg:grid-cols-[280px_1fr]">
            <div>
              <h2 id="areas-heading" className="font-body text-4xl md:text-5xl xl:text-6xl font-extrabold leading-tight text-royal-ink">
                Key Areas <span className="block text-royal-bright">We Deliver</span>
              </h2>
              <span aria-hidden="true" className="mt-4 block h-1.5 w-20 rounded-full bg-royal-bright" />
            </div>
            <ul className="grid gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {keyAreas.map(({ s, count }) => (
                <li key={s.slug} className="border-royal/15 sm:px-6 lg:border-l lg:[&:nth-child(3n+1)]:border-l-0 lg:[&:nth-child(3n+1)]:pl-0">
                  <Link href={`/projects?service=${s.slug}#project-list`} className="group block">
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-royal-tint to-white text-royal-bright shadow-[0_8px_18px_rgba(31,69,196,0.15)] ring-1 ring-royal/10 transition-colors group-hover:bg-royal-bright group-hover:text-white">
                      <Icon name={s.icon} size={26} />
                    </span>
                    <h3 className="mt-3 font-body text-xl font-bold text-royal-ink group-hover:text-royal-bright">{s.shortTitle}</h3>
                    <p className="mt-1 text-sm text-ink-muted">{s.bullets[0]}.</p>
                    <p className="mt-2 font-mono text-xs uppercase tracking-[0.18em] text-royal">
                      {count} {count === 1 ? "project" : "projects"}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───────── PROJECT LIST ───────── */}
      <section id="project-list" aria-labelledby="project-list-heading" className="scroll-mt-24 bg-white py-10 lg:py-12">
        <div className="container">
          <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="font-heading text-eyebrow font-semibold uppercase text-royal-bright">Portfolio</p>
              <h2 id="project-list-heading" className="mt-2 font-body text-4xl md:text-5xl xl:text-6xl font-extrabold text-royal-ink leading-[1.1]">
                Recent <span className="text-royal-bright">Work</span>
              </h2>
            </div>
            <p className="max-w-md text-ink-muted">Filter by service to see related work. Client names are shown only with permission.</p>
          </div>
          <Suspense fallback={<FilterBrowserFallback cards={cards} gridClassName={GRID} />}>
            <FilterBrowser param="service" ariaLabel="Filter projects by service" allLabel="All Projects" groups={groups} cards={cards} gridClassName={GRID} />
          </Suspense>
        </div>
      </section>

      {/* ───────── ON SITE (replaces the old "Life at Agency" strip) ───────── */}
      <section aria-labelledby="onsite-heading" className="bg-surface py-10 lg:py-12">
        <div className="container">
          <p className="font-heading text-eyebrow font-semibold uppercase text-royal-bright">Our Team at Work</p>
          <h2 id="onsite-heading" className="mt-2 font-body text-4xl md:text-5xl xl:text-6xl font-extrabold text-royal-ink leading-[1.1]">On Site</h2>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {onSite.map((img) => (
              <li key={img.src}>
                <figure className="group overflow-hidden rounded-[20px] border border-royal/10 bg-white shadow-[0_10px_28px_rgba(10,31,107,0.08)]">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 288px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <figcaption className="px-4 py-3 text-sm font-medium text-royal-ink">{img.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── CTA CARD (poster: "Get a Clear Picture of Your IT Health.") ───────── */}
      <section aria-labelledby="projects-cta" className="bg-white py-10 lg:py-12">
        <div className="container">
          <div className="grid items-center gap-8 rounded-[28px] bg-gradient-to-r from-[#EAF1FE] via-surface to-[#E3EDFD] p-6 ring-1 ring-royal/10 sm:p-10 lg:grid-cols-[auto_1fr_auto_1fr] lg:gap-8">
            <span className="inline-flex h-24 w-24 items-center justify-center rounded-[28px] bg-gradient-to-br from-royal-light via-royal-bright to-royal-dark text-white shadow-[0_16px_32px_rgba(37,99,235,0.45)]">
              <Icon name="shield" size={48} />
            </span>
            <div>
              <h2 id="projects-cta" className="font-body text-3xl md:text-4xl font-extrabold leading-tight text-royal-ink">
                Have a Project <span className="text-royal-bright">in Mind?</span>
              </h2>
              <p className="mt-2 text-ink-muted">Tell us the scope. We&apos;ll assess, quote and deliver — safely and to specification.</p>
            </div>
            <span aria-hidden="true" className="hidden h-24 w-px bg-royal/20 lg:block" />
            <div>
              <Link
                href="/quote"
                className="inline-flex h-14 items-center gap-3 rounded-full bg-gradient-to-r from-royal-bright to-royal py-2 pl-2 pr-7 font-heading text-lg font-bold text-white shadow-[0_14px_28px_rgba(37,99,235,0.4)] hover:brightness-110"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-royal-bright">
                  <Icon name="arrowRight" size={20} />
                </span>
                Request a Project Quote
              </Link>
              <p className="mt-3 text-sm text-ink-muted">Upload photos or drawings with your request.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── SERVICE STRIP (poster footer row) ───────── */}
      <nav aria-label="Our services" className="bg-gradient-to-r from-royal-deep via-royal-dark to-royal-deep py-6 text-white">
        <ul className="container flex flex-wrap items-center justify-center gap-x-2 gap-y-3 lg:justify-between">
          {services.slice(0, 6).map((s, i) => (
            <li key={s.slug} className="flex items-center">
              {i > 0 ? <span aria-hidden="true" className="mr-2 hidden h-6 w-px bg-white/25 lg:block" /> : null}
              <Link href={`/services/${s.slug}`} className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-white/90 hover:bg-white/10 hover:text-white">
                <Icon name={s.icon} size={20} className="text-royal-sky" /> {s.shortTitle}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
