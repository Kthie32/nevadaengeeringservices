import Link from "next/link";
import { Icon } from "@/components/Icon";
import { GlassCard } from "@/components/home/GlassCard";
import { site } from "@/content/site";

/**
 * "ENGINEERING EXCELLENCE IN ACTION" — the six cards from the original home page, styled after the
 * "Protect Your Digital Assets" inspiration: sky-blue canvas with soft clouds, one-line headline with
 * a pill highlight and side rules, frosted-glass cards, and a gradient pill CTA.
 */

export function ExcellenceCards() {
  const { intro, cards } = site.excellence;

  return (
    <section aria-labelledby="excellence-heading" className="relative isolate overflow-hidden bg-gradient-to-b from-[#E9F2FE] via-[#F3F8FF] to-[#E3EEFD] py-16 lg:py-24">
      {/* soft clouds / glows */}
      <div aria-hidden="true" className="absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-white blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 top-1/3 -z-10 h-80 w-80 rounded-full bg-white blur-3xl" />
      <div aria-hidden="true" className="absolute -left-10 top-0 -z-10 h-40 w-[45%] -skew-y-6 rounded-br-[120px] bg-gradient-to-r from-royal-bright/20 to-transparent" />
      <div aria-hidden="true" className="absolute -bottom-10 -right-10 -z-10 h-40 w-[40%] skew-y-6 rounded-tl-[120px] bg-gradient-to-l from-royal-bright/20 to-transparent" />

      <div className="container">
        {/* Headline — one line: Engineering [Excellence] in Action, with side rules */}
        <div className="text-center">
          <h2
            id="excellence-heading"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3 font-heading text-[34px] font-bold leading-none tracking-tight sm:text-[48px] lg:text-[56px]"
          >
            <span aria-hidden="true" className="hidden h-0.5 w-16 bg-gradient-to-r from-transparent to-royal-bright lg:block xl:w-24" />
            <span className="text-royal-ink">Engineering</span>
            <span className="rounded-2xl bg-gradient-to-r from-royal-bright via-royal to-royal-bright px-6 py-2 text-white shadow-[0_14px_32px_rgba(31,69,196,0.35)] sm:px-8 sm:py-3">
              Excellence
            </span>
            <span className="text-royal">in Action</span>
            <span aria-hidden="true" className="hidden h-0.5 w-16 bg-gradient-to-l from-transparent to-royal-bright lg:block xl:w-24" />
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg font-medium text-royal-ink">{intro}</p>
        </div>

        {/* Cards */}
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c) => (
            <li key={c.title} className="flex">
              <GlassCard href={c.href} linkLabel={`${c.title} — view service`} image={c.image} icon={c.icon} title={c.title} text={c.text} />
            </li>
          ))}
        </ul>

        {/* CTA pill */}
        <div className="mt-12 flex justify-center">
          <Link
            href="/projects"
            className="inline-flex h-14 items-center gap-3 rounded-full bg-gradient-to-r from-royal-dark via-royal-bright to-royal-dark px-10 font-heading text-lg font-bold text-white shadow-[0_14px_30px_rgba(31,69,196,0.4)] hover:brightness-110"
          >
            See Our Work in Action <Icon name="arrowRight" size={22} />
          </Link>
        </div>
      </div>
    </section>
  );
}
