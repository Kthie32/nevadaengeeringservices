import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { Placeholder } from "@/components/Placeholder";
import { ButtonPrimary, Eyebrow, WhatsAppButton } from "@/components/ui";
import type { Project } from "@/content/projects";
import type { Product } from "@/content/products";
import { site } from "@/content/site";
import { breadcrumbJsonLd } from "@/lib/seo";
import { isPlaceholder, whatsappLink } from "@/lib/config";

/* ---------- Breadcrumbs + inner-page hero ---------- */

export type Crumb = { name: string; path: string };

export function PageHero({
  crumbs,
  eyebrow,
  title,
  intro,
  image,
  actions,
}: {
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  intro?: string;
  image?: { src: string; alt: string };
  actions?: ReactNode;
}) {
  const all = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <section className="relative isolate overflow-hidden bg-navy-dark text-white">
      <JsonLd data={breadcrumbJsonLd(all)} />
      {image ? (
        <>
          <Image src={image.src} alt={image.alt} fill priority sizes="100vw" className="-z-20 object-cover" />
          <div className="hero-overlay absolute inset-0 -z-10" aria-hidden="true" />
        </>
      ) : null}
      <div className="container py-10 lg:py-14">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/75">
          <ol className="flex flex-wrap items-center gap-2">
            {all.map((c, i) => (
              <li key={c.path} className="flex items-center gap-2">
                {i > 0 ? <span aria-hidden="true">/</span> : null}
                {i === all.length - 1 ? (
                  <span aria-current="page" className="text-white">
                    {c.name}
                  </span>
                ) : (
                  <Link href={c.path} className="hover:text-white hover:underline">
                    {c.name}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="max-w-3xl">
          {eyebrow ? <Eyebrow onDark>{eyebrow}</Eyebrow> : null}
          <h1 className="font-heading text-[2.6rem] md:text-6xl xl:text-7xl font-bold uppercase leading-[1.1]">{title}</h1>
          {intro ? <p className="mt-6 text-lg text-white/85">{intro}</p> : null}
          {actions ? <div className="mt-8 flex flex-wrap gap-4">{actions}</div> : null}
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ accordion (native details/summary: keyboard accessible, no JS) ---------- */

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="divide-y divide-line rounded-card border border-line bg-white">
      {items.map((f) => (
        <details key={f.q} className="group p-6 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-lg font-semibold text-navy">
            {f.q}
            <Icon name="plus" size={20} className="shrink-0 transition-transform group-open:rotate-45" />
          </summary>
          <p className="mt-4 text-ink-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/* ---------- CTA band ---------- */

export function CtaBand({ title = site.ctaBand.title, text = site.ctaBand.text, quoteHref = "/quote", waMessage }: { title?: string; text?: string; quoteHref?: string; waMessage?: string }) {
  return (
    <section aria-labelledby="cta-band-heading" className="bg-navy py-10 text-white lg:py-14">
      <div className="container flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <h2 id="cta-band-heading" className="font-heading text-4xl md:text-5xl xl:text-6xl font-bold leading-[1.1]">
            {title}
          </h2>
          <p className="mt-4 text-lg text-white/85">{text}</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <ButtonPrimary href={quoteHref}>Request a Quote</ButtonPrimary>
          <WhatsAppButton message={waMessage} />
        </div>
      </div>
    </section>
  );
}

/* ---------- Project card ---------- */

function ProjectMeta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2 text-sm">
      <dt className="font-semibold text-ink">{label}:</dt>
      <dd>{isPlaceholder(value) ? <Placeholder inline label={value.replace(/^\[|\]$/g, "")} className="px-2 py-0 text-xs" /> : value}</dd>
    </div>
  );
}

export function ProjectCard({ project, headingLevel = "h3" }: { project: Project; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  const img = project.images[0];
  return (
    <article className="flex w-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-card">
      <figure>
        <div className="relative aspect-[4/3] bg-surface">
          <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
        </div>
        <figcaption className="border-b border-line px-6 py-2 text-xs text-ink-muted">{img.caption}</figcaption>
      </figure>
      <div className="flex flex-1 flex-col p-6">
        <H className="font-heading text-h3 font-semibold text-navy">{project.title}</H>
        <p className="mt-2 text-ink-muted">{project.scope}</p>
        <dl className="mt-4 space-y-1">
          <ProjectMeta label="Client" value={project.client} />
          <ProjectMeta label="Location" value={project.location} />
          <ProjectMeta label="Year" value={project.year} />
        </dl>
      </div>
    </article>
  );
}

/* ---------- Product card ---------- */

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="flex w-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-card">
      <div className="relative aspect-square bg-white">
        <Image src={product.image.src} alt={product.image.alt} fill sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw" className="object-contain p-4" />
      </div>
      <div className="flex flex-1 flex-col border-t border-line p-6">
        <h3 className="font-heading text-2xl font-bold text-navy">{product.name}</h3>
        <p className="mt-2 text-sm text-ink-muted">{product.description}</p>
        <div className="mt-auto grid gap-2 pt-6">
          <Link
            href={`/quote?product=${product.slug}`}
            className="inline-flex h-12 items-center justify-center rounded-full border-[1.5px] border-navy px-4 font-heading font-semibold text-navy hover:bg-navy hover:text-white"
          >
            Request Quote<span className="sr-only"> for {product.name}</span>
          </Link>
          <a
            href={whatsappLink(`Hello Nevada Engineering, I would like to ask about: ${product.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-4 font-heading font-semibold text-navy-dark hover:bg-whatsapp-hover"
          >
            <Icon name="whatsapp" size={18} /> Ask on WhatsApp<span className="sr-only"> about {product.name} (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </article>
  );
}

