import Image from "next/image";
import Link from "next/link";
import { SpinningRing } from "@/components/about/SpinningRing";
import { Icon } from "@/components/Icon";
import { services } from "@/content/services";
import { site } from "@/content/site";

/**
 * "TAILORED SOLUTIONS FOR EVERY PROJECT" — royal-blue infographic (from the Leontra "Transforming
 * Tomorrow" inspiration image): big condensed headline + highlighted intro + quote + gradient card on
 * the left; the 10 services orbiting a dark photo circle on the right; values strip; blue tagline band.
 * (Contact row intentionally omitted — contact details live in the top bar, footer and WhatsApp button.)
 */

/* Orbit geometry in a 720 × 640 box (percent-positioned, shown from xl up). */
const W = 720;
const H = 640;
const CX = W / 2;
const CY = H / 2;
const RX = 205;
const RY = 230;

const nodes = services.map((s, i) => {
  const deg = -90 + i * (360 / services.length);
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const side: "right" | "left" | "top" | "bottom" = cos > 0.35 ? "right" : cos < -0.35 ? "left" : sin < 0 ? "top" : "bottom";
  return { s, x: CX + RX * cos, y: CY + RY * sin, side };
});

const arcDots = services.map((_, i) => {
  const rad = ((-90 + (i + 0.5) * (360 / services.length)) * Math.PI) / 180;
  return { x: CX + RX * Math.cos(rad), y: CY + RY * Math.sin(rad) };
});

const labelPos = {
  right: "left-[calc(100%+8px)] top-1/2 -translate-y-1/2 text-left",
  left: "right-[calc(100%+8px)] top-1/2 -translate-y-1/2 text-right",
  top: "bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 text-center",
  bottom: "top-[calc(100%+8px)] left-1/2 -translate-x-1/2 text-center",
} as const;

const valueIcons = ["award", "handshake", "users", "pin", "clock"];

const blueGrad = "bg-gradient-to-br from-royal-bright via-royal to-royal-deep";

function CenterCircle({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-full shadow-[0_20px_50px_rgba(10,31,107,0.35)] ring-[10px] ring-white ${className}`}>
      <Image src="/images/services/industrial-technical-consultancy.webp" alt="" aria-hidden="true" fill sizes="290px" className="object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-royal-deep via-royal-dark/90 to-royal/70" />
      <div className="relative flex h-full flex-col items-center justify-center px-8 text-center text-white">
        <p className="font-heading text-[26px] font-bold leading-[1.15] xl:text-[30px]">
          Smart Engineering for Every <span className="text-royal-sky">Project.</span>
        </p>
        <span aria-hidden="true" className="mt-3 h-1 w-14 rounded-full bg-royal-sky" />
      </div>
    </div>
  );
}

function NodeIcon({ icon }: { icon: string }) {
  return (
    <span className="inline-flex h-[72px] w-[72px] items-center justify-center rounded-full bg-white text-royal shadow-[0_10px_28px_rgba(31,69,196,0.18)] ring-2 ring-royal/15 transition-colors group-hover:bg-royal group-hover:text-white">
      <Icon name={icon} size={30} />
    </span>
  );
}

export function ServicesOrbit() {
  const dotsDark = { backgroundImage: "radial-gradient(rgba(255,255,255,0.55) 2.2px, transparent 2.4px)", backgroundSize: "18px 18px" };
  const dotsBlue = { backgroundImage: "radial-gradient(#2563EB 1.6px, transparent 1.8px)", backgroundSize: "14px 14px" };

  return (
    <section aria-labelledby="services-heading" className="relative isolate overflow-hidden bg-gradient-to-br from-[#F4F7FE] via-white to-[#EEF3FD] pt-10 lg:pt-14">
      {/* decorative dot fields */}
      <div aria-hidden="true" className="absolute left-0 top-8 -z-10 hidden h-28 w-[26%] rounded-r-sm bg-royal-deep lg:block" style={dotsDark} />
      <div aria-hidden="true" className="absolute right-0 top-[45%] -z-10 hidden h-72 w-40 opacity-40 lg:block [mask-image:linear-gradient(to_left,black,transparent)]" style={dotsBlue} />

      <div className="container">
        <div className="grid gap-8 xl:grid-cols-[1fr_720px] xl:gap-8">
          {/* ── Left column ── */}
          <div className="xl:pt-32">
            <span aria-hidden="true" className="block h-1.5 w-20 bg-royal-bright" />
            <h2 id="services-heading" className="mt-4 font-heading font-bold uppercase leading-[0.9] tracking-tight">
              <span className="block text-[56px] text-royal-ink sm:text-[80px] xl:text-[88px]">Tailored</span>
              <span className="block bg-gradient-to-r from-royal-bright to-royal-light bg-clip-text text-[56px] text-transparent sm:text-[80px] xl:text-[88px]">Solutions.</span>
              <span className="mt-3 block text-[22px] tracking-normal text-royal-ink sm:text-[26px]">For Every Project</span>
            </h2>
            <p className="mt-6 max-w-md text-[22px] leading-snug text-royal-ink">
              Ten specialist services that cut <strong className="font-bold text-royal-bright">downtime,</strong> boost{" "}
              <strong className="font-bold text-royal-bright">efficiency</strong> and keep sites <strong className="font-bold text-royal-bright">safe.</strong>
            </p>
            <span aria-hidden="true" className="mt-6 block h-1 w-20 bg-royal-bright" />
            <blockquote className="mt-6 flex max-w-md gap-4 text-lg text-royal-ink">
              <Icon name="quote" size={34} className="mt-1 shrink-0 text-royal-bright" />
              <p>
                From consultancy and design to installation, maintenance and supply — one team takes your project from first visit to{" "}
                <strong className="font-bold text-royal-bright">handover.</strong>
              </p>
            </blockquote>
            <Link href="/services" className={`group mt-8 flex max-w-sm items-center gap-5 rounded-2xl p-5 text-white shadow-[0_16px_36px_rgba(31,69,196,0.35)] ${blueGrad}`}>
              <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/25">
                <Icon name="gear" size={36} />
              </span>
              <span className="text-[22px] font-light leading-tight">
                Smart Engineering.
                <br />
                Reliable Solutions.
                <br />
                <span className="inline-flex items-center gap-2 font-medium group-hover:underline">
                  Explore All Services <Icon name="arrowRight" size={20} />
                </span>
              </span>
            </Link>
          </div>

          {/* ── Right column: orbit (xl+) ── */}
          <div className="relative hidden xl:block" style={{ width: W, height: H }}>
            {/* Spinning layer: 3 fast clockwise turns over 15 s, slowing to a stop, then a 10–12 s rest.
                Icons counter-rotate to stay upright; labels fade out while spinning, back in at rest. */}
            <SpinningRing className="group/orbit absolute inset-0" spinMs={15_000} turns={3} restMs={[10_000, 12_000]} startDelayMs={1_500} easing="cubic-bezier(.4,0,.15,1)">
              <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible">
                <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="#1F45C4" strokeOpacity=".35" strokeWidth="2" />
                <ellipse cx={CX} cy={CY} rx={RX + 26} ry={RY + 26} fill="none" stroke="#2563EB" strokeOpacity=".18" strokeWidth="1.5" strokeDasharray="4 8" />
                {arcDots.map((d, i) => (
                  <circle key={i} cx={d.x} cy={d.y} r="5" fill="#1F45C4" />
                ))}
              </svg>
              <ul>
                {nodes.map(({ s, x, y, side }) => (
                  <li key={s.slug} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
                    <Link href={`/services/${s.slug}`} data-counter className="group relative block rounded-full">
                      <NodeIcon icon={s.icon} />
                      <span className={`absolute w-[124px] transition-opacity duration-500 group-data-[spinning=true]/orbit:opacity-0 ${labelPos[side]}`}>
                        <span className="block font-heading text-[14px] font-bold uppercase leading-tight text-royal group-hover:underline">{s.shortTitle}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </SpinningRing>
            <CenterCircle className="absolute left-1/2 top-1/2 h-[290px] w-[290px] -translate-x-1/2 -translate-y-1/2" />
          </div>

          {/* ── Right column: stacked fallback (below xl) ── */}
          <div className="xl:hidden">
            <CenterCircle className="mx-auto h-[260px] w-[260px]" />
            <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="group flex flex-col items-center gap-3 text-center">
                    <NodeIcon icon={s.icon} />
                    <span className="font-heading text-[14px] font-bold uppercase leading-tight text-royal group-hover:underline">{s.shortTitle}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── Values strip ── */}
        <ul className="relative z-10 mt-8 grid grid-cols-2 gap-y-8 rounded-2xl border border-royal/10 bg-white px-4 py-8 shadow-[0_12px_32px_rgba(10,31,107,0.10)] sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-royal/15 lg:px-0">
          {site.about.highlights.map((h, i) => (
            <li key={h} className="flex flex-col items-center gap-3 px-4 text-center">
              <Icon name={valueIcons[i]} size={40} className="text-royal-bright" />
              <span className="text-[15px] leading-snug text-royal-ink">{h}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* ── Blue band with tagline + contacts ── */}
      <div className="-mt-10 bg-gradient-to-r from-royal-deep via-royal-dark to-royal-deep pb-8 pt-14 text-white">
        <div className="container text-center">
          <p className="text-lg text-white/90 sm:text-xl">Engineering, maintenance and quality supplies across Uganda.</p>
          <p className="mt-1 flex items-center justify-center gap-4 font-heading text-xl font-bold text-royal-sky sm:text-2xl">
            <span aria-hidden="true" className="hidden h-px w-20 bg-royal-sky/60 sm:block" />
            {site.taglineSentence}
            <span aria-hidden="true" className="hidden h-px w-20 bg-royal-sky/60 sm:block" />
          </p>
        </div>
      </div>
    </section>
  );
}
