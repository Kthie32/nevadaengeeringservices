import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { DisplayHeading, EyebrowLine, SECTION_Y } from "@/components/home/HomeParts";
import { site } from "@/content/site";

/**
 * "ENGINEERING EXCELLENCE IN ACTION" — three photo cards with an overlapping round icon badge
 * ("Refined landing" field showcase). Each card opens its service page; the button below opens
 * the full services list.
 */
export function ExcellenceCards() {
  const { intro, cards } = site.excellence;

  return (
    <section aria-labelledby="excellence-heading" className={`bg-white ${SECTION_Y}`}>
      <Reveal className="container flex flex-col gap-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <EyebrowLine>Field Showcase</EyebrowLine>
            <DisplayHeading id="excellence-heading">Engineering Excellence in Action</DisplayHeading>
          </div>
          <p className="max-w-md text-body-md text-ink-muted">{intro}</p>
        </div>

        <ul className="grid gap-8 md:grid-cols-3">
          {cards.slice(0, 3).map((c, i) => (
            <li key={c.title} data-anim className="animate-fade-up" style={{ animationDelay: `${0.1 + i * 0.15}s` }}>
              <Link href={c.href} className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
                <span className="relative block">
                  <span className="relative block h-56 overflow-hidden">
                    <Image src={c.image.src} alt={c.image.alt} fill sizes="(min-width: 768px) 400px, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  </span>
                  <span
                    aria-hidden="true"
                    className={`absolute -bottom-6 left-6 inline-flex h-12 w-12 items-center justify-center rounded-full border-4 border-surface shadow-sm transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110 ${
                      i % 2 ? "bg-accent text-on-accent" : "bg-royal text-white"
                    }`}
                  >
                    <Icon name={c.icon} size={20} />
                  </span>
                </span>
                <span className="flex flex-1 flex-col gap-2 p-6 pt-9">
                  <span className="font-heading text-title-lg font-bold text-royal-ink group-hover:underline">{c.title}</span>
                  <span className="text-body-md text-ink-muted">{c.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex justify-center">
          <Link href="/services" className="inline-flex h-12 items-center gap-2 rounded-btn bg-royal px-7 text-label-lg font-semibold text-white transition-colors hover:bg-royal-dark">
            Read More About Our Services <Icon name="arrowRight" size={18} />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
