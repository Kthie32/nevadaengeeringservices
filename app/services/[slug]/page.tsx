import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { CtaBand, Faq, PageHero, ProcessSteps } from "@/components/sections";
import { GlassCard } from "@/components/home/GlassCard";
import { ButtonPrimary, Section, SectionHeading, TextLink, WhatsAppButton } from "@/components/ui";
import { productCategories } from "@/content/products";
import { projects } from "@/content/projects";
import { getService, services } from "@/content/services";
import { site } from "@/content/site";
import { pageMetadata, serviceJsonLd } from "@/lib/seo";

type Params = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export function generateMetadata({ params }: Params) {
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

export default function ServicePage({ params }: Params) {
  const service = getService(params.slug);
  if (!service) notFound();

  const own = projects.filter((p) => p.service === service.slug);
  const related = (own.length ? own : projects.filter((p) => p.featured)).slice(0, 3);
  const category = productCategories.find((c) => c.slug === service.relatedProductCategory);
  const others = services.filter((s) => s.slug !== service.slug);
  const waMessage = `Hello Nevada Engineering, I would like to enquire about ${service.title}.`;

  return (
    <>
      <JsonLd data={serviceJsonLd(service)} />
      <PageHero
        crumbs={[
          { name: "Services", path: "/services" },
          { name: service.title, path: `/services/${service.slug}` },
        ]}
        eyebrow="Our Services"
        title={service.title}
        intro={service.summary}
        image={service.image}
        actions={
          <>
            <ButtonPrimary href={`/quote?service=${service.slug}`}>Request a Quote</ButtonPrimary>
            <WhatsAppButton message={waMessage} />
          </>
        }
      />

      {/* What we do */}
      <Section labelledBy="scope-heading">
        <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-16">
          <div>
            <SectionHeading id="scope-heading" eyebrow="Scope" title="What We Do" intro={service.intro} />
            <ul className="grid gap-4 sm:grid-cols-2">
              {service.scope.map((item) => (
                <li key={item} className="flex gap-3 rounded-card border border-line p-4">
                  <Icon name="check" size={20} className="mt-0.5 shrink-0 text-navy" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <aside aria-labelledby="industries-heading" className="h-fit rounded-card bg-surface p-6">
            <h2 id="industries-heading" className="font-heading text-h3 font-semibold text-navy">
              Industries We Serve
            </h2>
            <ul className="mt-4 space-y-3">
              {service.industries.map((ind) => (
                <li key={ind} className="flex items-center gap-3">
                  <Icon name="factory" size={18} className="shrink-0 text-navy" />
                  {ind}
                </li>
              ))}
            </ul>
            {category ? (
              <div className="mt-6 border-t border-line pt-6">
                <p className="text-sm text-ink-muted">Need supplies for this work?</p>
                <TextLink href={`/products?category=${category.slug}`} className="mt-1">
                  Browse {category.name}
                </TextLink>
              </div>
            ) : null}
          </aside>
        </div>
      </Section>

      {/* Process */}
      <Section tone="surface" labelledBy="process-heading">
        <SectionHeading id="process-heading" eyebrow="How We Work" title="Our Process" />
        <ProcessSteps steps={site.process} />
      </Section>

      {/* Related projects */}
      {related.length > 0 ? (
        <Section labelledBy="related-heading">
          <SectionHeading id="related-heading" eyebrow="Our Work" title={own.length ? "Related Projects" : "Recent Projects"} />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => (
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
          <div className="mt-8">
            <TextLink href={own.length ? `/projects?service=${service.slug}` : "/projects"}>See all projects</TextLink>
          </div>
        </Section>
      ) : null}

      {/* FAQ */}
      <Section tone="surface" labelledBy="faq-heading">
        <div className="grid gap-10 lg:grid-cols-[360px_1fr] lg:gap-16">
          <SectionHeading id="faq-heading" eyebrow="FAQ" title="Frequently Asked Questions" intro="Can't find your answer? Call or WhatsApp us during working hours." />
          <Faq items={service.faqs} />
        </div>
      </Section>

      {/* Other services */}
      <Section labelledBy="other-services-heading">
        <h2 id="other-services-heading" className="font-heading text-h3 font-semibold text-navy">
          Other Services
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((s) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`} className="flex h-full items-center gap-3 rounded-card border border-line p-4 font-medium text-navy hover:border-navy">
                <Icon name={s.icon} size={20} className="shrink-0" />
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand title={`Talk to Us About ${service.shortTitle}`} quoteHref={`/quote?service=${service.slug}`} waMessage={waMessage} />
    </>
  );
}
