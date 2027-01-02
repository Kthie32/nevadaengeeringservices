import Image from "next/image";
import { CtaBand, PageHero } from "@/components/shared/sections";
import { SocialLinks } from "@/components/shared/SocialLinks";
import { teamSocial } from "@/content/social";
import { team } from "@/content/team";
import { isPlaceholder } from "@/lib/config";
import { ensureContent } from "@/server/content/live";
import { notFoundOrRedirect } from "@/server/content/redirects";
import { pageMetadata } from "@/lib/seo";

type Params = { params: { slug: string } };
export const dynamicParams = true;

export async function generateStaticParams() {
  await ensureContent();
  return team.map((m) => ({ slug: m.slug }));
}

const bioOf = (m: (typeof team)[number]) => (isPlaceholder(m.bio) ? `${m.name} is ${m.title} at Nevada Engineering Services and Supplies Ltd.` : m.bio);

export async function generateMetadata({ params }: Params) {
  await ensureContent();
  const m = team.find((x) => x.slug === params.slug);
  if (!m) return {};
  return pageMetadata({ title: `${m.name} — ${m.title} | Nevada Engineering`, description: bioOf(m).slice(0, 158), path: `/team/${m.slug}`, image: m.photo.src, imageAlt: m.photo.alt });
}

/** Individual team profile, from Admin → Team. */
export default async function TeamProfile({ params }: Params) {
  await ensureContent();
  const m = team.find((x) => x.slug === params.slug);
  if (!m) return notFoundOrRedirect(`/team/${params.slug}`);
  return (
    <>
      <PageHero crumbs={[{ name: "Team", path: "/team" }, { name: m.name, path: `/team/${m.slug}` }]} eyebrow={m.title} title={m.name} />
      <section className="bg-white py-16 lg:py-20">
        <div className="container grid items-start gap-10 md:grid-cols-[320px_1fr]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-surface shadow-card">
            <Image src={m.photo.src} alt={m.photo.alt} fill sizes="320px" className="object-cover object-top" />
          </div>
          <div>
            <h2 className="heading-section text-royal-ink">About {m.name.split(" ")[0]}</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-ink-muted">{bioOf(m)}</p>
            <SocialLinks links={teamSocial[m.slug] ?? {}} owner={m.name} className="mt-6" itemClassName="bg-surface text-navy hover:bg-navy hover:text-white" />
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
