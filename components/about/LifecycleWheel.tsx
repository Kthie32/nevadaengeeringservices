import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { SpinningRing } from "@/components/about/SpinningRing";
import { getService } from "@/content/services";

/**
 * "FROM ENQUIRY TO HANDOVER" — lifecycle wheel (from the "Build What the World Runs On" poster),
 * in the royal palette. Eight stages of a Nevada job sit on a raised ring around a technician photo;
 * each segment links to the service that delivers that stage. Below the wheel, the same stages are
 * listed with a short description and links to every related service (this list is the accessible
 * version and the only version on phones, where a ring would be too small to read).
 */

type Stage = {
  title: string;
  text: string;
  icon: string;
  href: string;
  /** Service slugs (or "products") linked under the stage. */
  links: string[];
};

const stages: Stage[] = [
  {
    title: "Assessment & Advice",
    text: "We visit your site, listen to the problem and give practical engineering advice.",
    icon: "consult",
    href: "/services/industrial-and-technical-consultancy",
    links: ["industrial-and-technical-consultancy"],
  },
  {
    title: "Design & Drawings",
    text: "Structures, components and layouts designed to your load, space and budget.",
    icon: "design",
    href: "/services/customized-structural-and-component-designs",
    links: ["customized-structural-and-component-designs"],
  },
  {
    title: "Clear Quotation",
    text: "A clear scope and itemised quotation before any work starts.",
    icon: "check",
    href: "/quote",
    links: ["quote"],
  },
  {
    title: "Supply",
    text: "PPE, spares, consumables and materials, supplied from stock or sourced for you.",
    icon: "box",
    href: "/products",
    links: ["general-ppe-and-safety-supplies", "supply-of-industrial-spares-and-consumables", "products"],
  },
  {
    title: "Fabrication & Civil Works",
    text: "Steel fabrication, welding and civil works built safely to specification.",
    icon: "weld",
    href: "/services/welding-and-fabrication-works",
    links: ["welding-and-fabrication-works", "general-civil-works-and-material-supply"],
  },
  {
    title: "Installation",
    text: "Electrical, solar, HVAC and machinery installed and connected by our technicians.",
    icon: "solar",
    href: "/services/electrical-and-solar-supplies-and-installations",
    links: ["electrical-and-solar-supplies-and-installations", "heating-ventilation-and-air-conditioning-systems-hvac", "machine-installations-and-commissioning"],
  },
  {
    title: "Commissioning & Handover",
    text: "Testing, calibration and operator training before we hand over.",
    icon: "machine",
    href: "/services/machine-installations-and-commissioning",
    links: ["machine-installations-and-commissioning"],
  },
  {
    title: "Maintenance & Support",
    text: "Scheduled servicing, breakdown repairs and spares to keep you running.",
    icon: "maintenance",
    href: "/services/contractual-industrial-and-domestic-maintenance",
    links: ["contractual-industrial-and-domestic-maintenance", "heating-ventilation-and-air-conditioning-systems-hvac"],
  },
];

function linkFor(key: string) {
  if (key === "quote") return { href: "/quote", label: "Request a Quote" };
  if (key === "products") return { href: "/products", label: "Browse Products" };
  const s = getService(key);
  if (!s) throw new Error(`LifecycleWheel: unknown service "${key}"`);
  return { href: `/services/${s.slug}`, label: s.shortTitle };
}

/* ── Ring geometry (SVG viewBox 0 0 1000 1000) ── */
const C = 500;
const R_OUT = 470;
const R_IN = 255;
const STEP = 360 / stages.length;
const GAP = 1.4; // degrees between segments

const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(C + r * Math.cos(a)).toFixed(1)} ${(C + r * Math.sin(a)).toFixed(1)}`;
};

function segmentPath(i: number) {
  const mid = -90 + i * STEP;
  const a0 = mid - STEP / 2 + GAP;
  const a1 = mid + STEP / 2 - GAP;
  return `M${pt(R_OUT, a0)} A${R_OUT} ${R_OUT} 0 0 1 ${pt(R_OUT, a1)} L${pt(R_IN, a1)} A${R_IN} ${R_IN} 0 0 0 ${pt(R_IN, a0)} Z`;
}

function labelPos(i: number) {
  const a = ((-90 + i * STEP) * Math.PI) / 180;
  const r = (R_OUT + R_IN) / 2;
  return { left: `${(C + r * Math.cos(a)) / 10}%`, top: `${(C + r * Math.sin(a)) / 10}%` };
}

/** Highlight a segment while its label link is hovered or focused. */
const hoverCss = stages
  .map(
    (_, i) =>
      `.lc-wheel:has([data-seg=s${i}]:hover) .lc-seg-${i},.lc-wheel:has([data-seg=s${i}]:focus-visible) .lc-seg-${i}{fill:url(#lc-hover);stroke:#2563EB}`,
  )
  .join("");

export function LifecycleWheel() {
  return (
    <section aria-labelledby="lifecycle-heading" className="relative isolate overflow-hidden bg-gradient-to-b from-white via-royal-tint/60 to-white pb-10 pt-6 lg:pb-10 lg:pt-8">
      <span
        aria-hidden="true"
        className="absolute left-0 top-10 -z-10 h-56 w-40 opacity-50"
        style={{ backgroundImage: "radial-gradient(#1F45C4 1.1px, transparent 1.1px)", backgroundSize: "14px 14px", maskImage: "linear-gradient(to right, black, transparent)" }}
      />
      <span
        aria-hidden="true"
        className="absolute bottom-10 right-0 -z-10 h-56 w-40 opacity-50"
        style={{ backgroundImage: "radial-gradient(#1F45C4 1.1px, transparent 1.1px)", backgroundSize: "14px 14px", maskImage: "linear-gradient(to left, black, transparent)" }}
      />

      <div className="container">
        {/* Heading */}
        <div className="mx-auto max-w-4xl text-center">
          <h2 id="lifecycle-heading" className="font-heading text-4xl md:text-5xl xl:text-6xl font-bold leading-tight text-royal-ink">
            Engineering What <span className="text-royal-bright">Uganda Runs On</span>
          </h2>
          <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-14 rounded-full bg-royal-bright" />
          <p className="mt-4 text-lg text-ink">From assessment to maintenance — one team handles it all.</p>
        </div>

        {/* Wheel (tablet and up; decorative duplicate of the list below for screen readers) */}
        <div aria-hidden="true" className="lc-wheel relative mx-auto mt-8 hidden aspect-square w-full max-w-[720px] md:block">
          <style dangerouslySetInnerHTML={{ __html: hoverCss }} />
          {/* Static layer: glow rims + raised "thickness" (stays put so the 3D edge always sits below) */}
          <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <filter id="lc-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="14" />
              </filter>
            </defs>
            <circle cx={C} cy={C + 12} r={R_OUT + 6} fill="none" stroke="#3A6BF0" strokeWidth="18" opacity=".45" filter="url(#lc-glow)" />
            <circle cx={C} cy={C + 10} r={R_IN - 4} fill="none" stroke="#2563EB" strokeWidth="10" opacity=".55" filter="url(#lc-glow)" />
            <circle cx={C} cy={C + 16} r={(R_OUT + R_IN) / 2} fill="none" stroke="#BCD0FB" strokeWidth={R_OUT - R_IN} />
          </svg>

          {/* Spinning layer: segment faces + labels (labels counter-rotate to stay upright) */}
          <SpinningRing className="absolute inset-0">
            <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full overflow-visible">
              <defs>
                <linearGradient id="lc-face" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#FFFFFF" />
                  <stop offset="1" stopColor="#EEF3FD" />
                </linearGradient>
                <linearGradient id="lc-hover" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#F4F8FF" />
                  <stop offset="1" stopColor="#DCE7FE" />
                </linearGradient>
              </defs>
              {stages.map((_, i) => (
                <path key={i} d={segmentPath(i)} className={`lc-seg-${i} transition-[fill,stroke] duration-200`} fill="url(#lc-face)" stroke="#C9D8FB" strokeWidth="3" />
              ))}
            </svg>

            {/* Segment labels — each links to the service that delivers that stage */}
            {stages.map((s, i) => (
              <Link
                key={s.title}
                href={s.href}
                tabIndex={-1}
                data-seg={`s${i}`}
                style={labelPos(i)}
                className="group absolute w-[19%] -translate-x-1/2 -translate-y-1/2"
              >
                <span data-counter className="flex flex-col items-center text-center">
                  <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-royal-light to-royal-dark text-white shadow-[0_8px_18px_rgba(31,69,196,0.35)] transition-transform group-hover:-translate-y-1">
                    <Icon name={s.icon} size={24} />
                    <span className="absolute -right-2 -top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-white font-heading text-xs font-bold text-royal-bright shadow">
                      {i + 1}
                    </span>
                  </span>
                  <span className="mt-2 font-heading text-[12px] font-bold uppercase leading-tight tracking-wide text-royal-ink group-hover:text-royal-bright lg:text-[13px]">
                    {s.title}
                  </span>
                </span>
              </Link>
            ))}
          </SpinningRing>

          {/* Centre photo (does not spin) */}
          <div className="absolute left-1/2 top-1/2 aspect-square w-[46%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full shadow-[0_20px_50px_rgba(10,31,107,0.35)] ring-8 ring-white">
            <Image src="/images/hero-industrial-maintenance-technician.webp" alt="" fill sizes="340px" className="object-cover" />
            <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-royal/20" />
          </div>
        </div>

        {/* Stage list — full details and links (always shown; the only version on phones) */}
        <ol className="relative mx-auto mt-8 grid max-w-6xl gap-4 sm:grid-cols-2 md:mt-8 lg:grid-cols-4">
          {stages.map((s, i) => (
            <li key={s.title} className="flex gap-4 rounded-[18px] border border-royal/10 bg-white p-5 shadow-card">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-royal-light to-royal-dark font-heading text-lg font-bold text-white">
                {i + 1}
              </span>
              <div className="min-w-0">
                <h3 className="font-heading text-xl font-bold leading-tight text-royal-ink">
                  <Link href={s.href} className="hover:text-royal-bright hover:underline">
                    {s.title}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-ink-muted">{s.text}</p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {s.links.map((k) => {
                    const l = linkFor(k);
                    return (
                      <li key={k}>
                        <Link
                          href={l.href}
                          className="inline-flex items-center rounded-full bg-royal-tint px-2.5 py-1 text-xs font-semibold text-royal hover:bg-royal-bright hover:text-white"
                        >
                          {l.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          ))}
        </ol>

        {/* Pill strip */}
        <div className="mx-auto mt-8 max-w-3xl">
          <div className="flex flex-col items-center justify-between gap-4 rounded-full bg-white px-4 py-3 shadow-card ring-1 ring-royal/10 sm:flex-row sm:pl-3">
            <span className="flex items-center gap-3 text-center sm:text-left">
              <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-royal-light to-royal-dark text-white sm:inline-flex">
                <Icon name="wrench" size={22} />
              </span>
              <span className="text-ink">
                Start your project at <span className="font-semibold text-royal-bright">any stage</span>
              </span>
            </span>
            <Link
              href="/quote"
              className="inline-flex h-12 shrink-0 items-center gap-3 rounded-full bg-gradient-to-r from-royal-light to-royal-dark pl-6 pr-2 font-heading font-bold uppercase tracking-wide text-white shadow-[0_10px_24px_rgba(37,99,235,0.35)] hover:from-royal hover:to-royal-deep"
            >
              Request a Quote
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-royal-deep">
                <Icon name="arrowRight" size={16} />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
