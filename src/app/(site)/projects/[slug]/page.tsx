import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/shared/Icon";
import { CtaBand, PageHero } from "@/components/shared/sections";
import { projects } from "@/content/projects";
import { getService } from "@/content/services";
import { isPlaceholder } from "@/lib/config";
import { ensureContent } from "@/server/content/live";
import { notFoundOrRedirect } from "@/server/content/redirects";
import { fitDescription, pageMetadata, sectionTitle } from "@/lib/seo";

type Params = { params: { slug: string } };
export const dynamicParams = true;

export async function generateStaticParams() {
  await ensureContent();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params) {
  await ensureContent();
  const p = projects.find((x) => x.slug === params.slug);
  if (!p) return {};
  const where = [p.location, p.year].filter((v) => v && !isPlaceholder(v)).join(", ");
  const desc = `${p.scope.replace(/\.$/, "")}${where ? ` — ${where}` : ""}. A project by Nevada Engineering Services and Supplies Ltd, Uganda.`;
  return pageMetadata({ title: sectionTitle(p.title, "Projects"), description: fitDescription(desc), path: `/projects/${p.slug}`, image: p.images[0]?.src, imageAlt: p.images[0]?.alt });
}

/** Individual project (case study) page, from Admin → Projects. */
export default async function ProjectPage({ params }: Params) {
  await ensureContent();
  const p = projects.find((x) => x.slug === params.slug);
  if (!p) return notFoundOrRedirect(`/projects/${params.slug}`);
  const service = getService(p.service);
  const facts = [
    ["Client", p.client],
    ["Location", p.location],
    ["Year", p.year],
    ["Service", service?.title ?? ""],
  ].filter(([, v]) => v && !isPlaceholder(v));
  const others = projects.filter((x) => x.slug !== p.slug).slice(0, 3);
  return (
    <>
      <PageHero crumbs={[{ name: "Projects", path: "/projects" }, { name: p.title, path: `/projects/${p.slug}` }]} eyebrow="Project" title={p.title} intro={p.scope} image={p.images[0]} />
      <section className="bg-white py-16 lg:py-20">
        <div className="container grid gap-10 lg:grid-cols-[1fr_340px]">
          <div className="grid gap-4 sm:grid-cols-2">
            {p.images.map((im, i) => (
              <figure key={i} className={`overflow-hidden rounded-[20px] bg-surface shadow-card ${i === 0 ? "sm:col-span-2" : ""}`}>
                <div className="relative aspect-[16/10]">
                  <Image src={im.src} alt={im.alt} fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
                </div>
                {im.caption ? <figcaption className="px-4 py-2 text-sm text-ink-muted">{im.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
          <aside className="h-fit rounded-[20px] border border-line bg-surface p-6">
            <h2 className="heading-sub text-royal-ink">Project details</h2>
            <dl className="mt-4 space-y-3">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-ink-muted">{k}</dt>
                  <dd className="font-semibold text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            {service ? (
              <Link href={`/services/${service.slug}`} className="mt-6 inline-flex items-center gap-1 font-semibold text-accent-text hover:underline">
                About this service <Icon name="arrowRight" size={16} />
              </Link>
            ) : null}
          </aside>
        </div>
      </section>
      {others.length ? (
        <section className="bg-surface py-12">
          <div className="container">
            <h2 className="heading-sub text-royal-ink">More projects</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-3">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/projects/${o.slug}`} className="group block overflow-hidden rounded-[20px] border border-line bg-white shadow-card">
                    <div className="relative aspect-[4/3]">{o.images[0] ? <Image src={o.images[0].src} alt={o.images[0].alt} fill sizes="33vw" className="object-cover" /> : null}</div>
                    <p className="p-4 font-heading font-bold text-royal-ink group-hover:text-royal-bright">{o.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      <CtaBand />
    </>
  );
}
