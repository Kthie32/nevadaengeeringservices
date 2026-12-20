import Link from "next/link";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { CtaBand } from "@/components/sections";
import { TeamCircles } from "@/components/TeamCircles";
import { site } from "@/content/site";
import { PUBLIC_EMAIL } from "@/lib/config";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { ensureContent } from "@/lib/liveContent";
import { SystemPage } from "@/components/cms/SystemPage";

/**
 * OUR TEAM — circle-portrait layout (see components/TeamCircles.tsx) in the royal palette,
 * followed by the wider team (roles), careers block and CTA.
 */

export const metadata = pageMetadata({
  title: "Our Team | Nevada Engineering Services and Supplies",
  description:
    "Meet the leadership of Nevada Engineering: Bazira Jacob, Managing Director; Kyaterekera Moses, Operations Director; and Bisaso Michael, Technical Director.",
  path: "/team",
  image: "/images/about/nevada-engineering-team-uniform.webp",
});

const cvMailto = `mailto:${PUBLIC_EMAIL}?subject=${encodeURIComponent("CV submission — Nevada Engineering")}&body=${encodeURIComponent(
  "Hello Nevada Engineering,\n\nPlease find my CV attached.\n\nName:\nPhone:\nArea of expertise:\n",
)}`;

export default async function TeamPage() {
  await ensureContent();
  return <SystemPage pageKey="team" blocks={{ body: <Body /> }} />;
}

/** The built-in page content (one block in the admin page layout). */
function Body() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Team", path: "/team" }])} />

      {/* ───────── Leadership (circle portraits) ───────── */}
      <section aria-labelledby="team-h1" className="relative isolate overflow-hidden bg-[#F7F9FD] pb-10 pt-10 lg:pb-14 lg:pt-10">
        <div aria-hidden="true" className="absolute -left-32 top-20 -z-10 h-80 w-80 rounded-full bg-royal-tint blur-3xl" />
        <div aria-hidden="true" className="absolute -right-32 bottom-10 -z-10 h-80 w-80 rounded-full bg-royal-tint blur-3xl" />
        <div className="container">
          <nav aria-label="Breadcrumb" className="mb-8 text-sm text-ink-muted">
            <ol className="flex items-center gap-2">
              <li>
                <Link href="/" className="hover:text-royal-bright hover:underline">Home</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-royal">Team</li>
            </ol>
          </nav>
          <TeamCircles as="h1" headingId="team-h1" />
        </div>
      </section>

      {/* ───────── Wider team ───────── */}
      <section aria-labelledby="crew-heading" className="bg-white py-10 lg:py-12">
        <div className="container">
          <div className="text-center">
            <h2 id="crew-heading" className="font-heading text-4xl md:text-5xl xl:text-6xl font-bold uppercase tracking-wide text-royal-ink leading-[1.1]">
              Our <span className="text-royal-bright">Technicians</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-ink-muted">Behind every project is a hands-on crew of skilled technicians.</p>
          </div>
          <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {site.about.widerTeam.map((r) => (
              <li key={r.title} className="group rounded-[22px] border border-royal/10 bg-white p-6 text-center shadow-[0_12px_30px_rgba(10,31,107,0.08)] transition-all hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(10,31,107,0.14)]">
                <span className="relative mx-auto inline-flex h-20 w-20 items-center justify-center">
                  <span aria-hidden="true" className="absolute inset-0 translate-x-1 translate-y-0.5 rounded-full border-[5px] border-royal-sky" />
                  <span className="relative inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-royal-light via-royal-bright to-royal-dark text-white">
                    <Icon name={r.icon} size={28} />
                  </span>
                </span>
                <h3 className="mt-4 font-heading text-xl font-bold uppercase tracking-wide text-royal-ink">{r.title}</h3>
                <p className="mt-2 text-sm text-ink-muted">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Careers ───────── */}
      <section aria-labelledby="careers-heading" className="bg-surface py-10 lg:py-12">
        <div className="container">
          <div className="grid items-center gap-8 rounded-[28px] bg-gradient-to-r from-royal-deep via-royal-dark to-royal p-8 text-white shadow-[0_20px_44px_rgba(10,31,107,0.3)] lg:grid-cols-[1fr_auto] lg:p-12">
            <div>
              <p className="font-heading text-eyebrow font-semibold uppercase text-royal-sky">Careers</p>
              <h2 id="careers-heading" className="mt-2 font-heading text-4xl md:text-5xl xl:text-6xl font-bold leading-[1.1]">{site.careers.title}</h2>
              <p className="mt-3 max-w-2xl text-white/85">{site.careers.text}</p>
              <p className="mt-2 text-sm text-white/70">No vacancies are advertised right now — we keep CVs on file for future openings.</p>
            </div>
            <a href={cvMailto} className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 font-heading font-semibold text-royal-deep hover:bg-royal-tint">
              <Icon name="mail" size={18} /> Send Your CV
            </a>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
