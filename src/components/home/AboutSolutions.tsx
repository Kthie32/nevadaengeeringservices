import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { EyebrowLine, SECTION_Y } from "@/components/home/HomeParts";
import { ServicesOrbit } from "@/components/home/ServicesOrbit";

type Point = { title: string; short: string; icon: string };

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

/**
 * ABOUT + TAILORED SOLUTIONS — one section: "Engineering solutions that keep your business moving"
 * (who we are + strengths) on the left, the animated "Tailored Solutions" service orbit on the right.
 */
export function AboutSolutions({ eyebrow, copy, points }: { eyebrow: string; copy: string; points: Point[] }) {
  const dots = { backgroundImage: "radial-gradient(rgb(var(--c-royal) / 0.22) 2.5px, transparent 2.7px)", backgroundSize: "18px 18px" };

  return (
    <section aria-labelledby="about-heading" className={`relative isolate overflow-hidden border-b border-line bg-gradient-to-br from-white via-surface to-mist ${SECTION_Y}`}>
      {/* decoration: dot field (top-left), hex lines (bottom-right) */}
      <div aria-hidden="true" className="absolute left-0 top-10 -z-10 h-56 w-28 [mask-image:linear-gradient(to_right,black,transparent)]" style={dots} />
      <svg aria-hidden="true" viewBox="0 0 300 300" className="absolute -bottom-10 -right-10 -z-10 hidden w-80 text-royal/10 lg:block">
        <g fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M150 20l104 60v120l-104 60L46 200V80Z" />
          <path d="M150 80l52 30v60l-52 30-52-30v-60Z" />
          <path d="M150 20v60M254 80l-52 30M254 200l-52-30M150 260v-60M46 200l52-30M46 80l52 30" />
        </g>
      </svg>

      <Reveal className="container grid items-center gap-12 xl:grid-cols-[minmax(0,1fr)_640px] xl:gap-10">
        {/* ── About ── */}
        <div className="flex flex-col gap-5">
          <div data-anim className="animate-fade-up" style={delay(0)}>
            <EyebrowLine>{eyebrow}</EyebrowLine>
            <h2 id="about-heading" className="heading-section text-royal-ink">
              Engineering solutions that keep your business moving.
            </h2>
          </div>


          <p data-anim className="max-w-xl animate-fade-up text-body-md text-ink-muted" style={delay(0.16)}>
            {copy}
          </p>

          <ul className="flex max-w-xl flex-col">
            <li data-anim className="flex animate-fade-up items-center gap-4 rounded-full border border-line bg-white p-2.5 pr-6 shadow-md" style={delay(0.22)}>
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-royal text-white">
                <Icon name="gear" size={18} className="motion-safe-loop animate-spin-slow" />
              </span>
              <span>
                <span className="block font-heading text-title-md font-bold text-royal-ink">Minimise downtime,</span>
                <span className="block text-body-md text-ink">maximise your efficiency.</span>
              </span>
            </li>
            {points.map((p, i) => (
              <li
                key={p.title}
                data-anim
                className={`flex animate-fade-up items-center gap-4 px-3 py-3.5 ${i < points.length - 1 ? "border-b border-line" : ""}`}
                style={delay(0.3 + i * 0.08)}
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-royal shadow-sm">
                  <Icon name={p.icon} size={18} />
                </span>
                <span>
                  <span className="block font-heading text-title-md font-bold text-ink">{p.title}</span>
                  <span className="block text-label-sm text-royal-light">{p.short}</span>
                </span>
              </li>
            ))}
          </ul>

          <div data-anim className="flex animate-fade-up flex-wrap gap-3" style={delay(0.55)}>
            <Link href="/about" className="inline-flex h-11 items-center gap-2 rounded-btn border border-line bg-white px-5 text-label-lg font-semibold text-royal-ink shadow-sm transition-colors hover:border-royal">
              About Nevada Engineering <Icon name="arrowRight" size={16} />
            </Link>
            <Link href="/services" className="inline-flex h-11 items-center gap-2 rounded-btn bg-accent px-5 text-label-lg font-semibold text-on-accent transition-colors hover:bg-accent-hover">
              Explore All Services <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        </div>

        {/* ── Tailored Solutions orbit ── */}
        <div>
          <div data-anim className="mb-2 animate-fade-up text-center" style={delay(0.1)}>
            <EyebrowLine>For Every Project</EyebrowLine>
            <h3 className="heading-section text-royal-ink">Tailored Solutions</h3>
            <p className="mx-auto mt-1 max-w-md text-body-md text-ink-muted">Ten specialist services that cut downtime, boost efficiency and keep sites safe.</p>
          </div>
          <ServicesOrbit />
        </div>
      </Reveal>
    </section>
  );
}
