import Image from "next/image";
import Link from "next/link";
import { SpinningRing } from "@/components/about/SpinningRing";
import { Icon } from "@/components/shared/Icon";
import { services } from "@/content/services";

/**
 * "TAILORED SOLUTIONS" ORBIT — the original animated infographic: the 10 services orbit a dark
 * photo circle. The ring spins 3 fast turns, slows to a stop and rests; icons counter-rotate to stay
 * upright and labels fade out while it spins. Below xl it becomes a stacked grid.
 */

/* Orbit geometry in a 640 × 600 box (pixel-positioned, shown from xl up). */
const W = 640;
const H = 600;
const CX = W / 2;
const CY = H / 2;
const RX = 190;
const RY = 215;

const nodes = () =>
  services.map((s, i) => {
    const deg = -90 + i * (360 / services.length);
    const rad = (deg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const side: "right" | "left" | "top" | "bottom" = cos > 0.35 ? "right" : cos < -0.35 ? "left" : sin < 0 ? "top" : "bottom";
    return { s, x: CX + RX * cos, y: CY + RY * sin, side };
  });

const arcDots = () =>
  services.map((_, i) => {
    const rad = ((-90 + (i + 0.5) * (360 / services.length)) * Math.PI) / 180;
    return { x: CX + RX * Math.cos(rad), y: CY + RY * Math.sin(rad) };
  });

const labelPos = {
  right: "left-[calc(100%+8px)] top-1/2 -translate-y-1/2 text-left",
  left: "right-[calc(100%+8px)] top-1/2 -translate-y-1/2 text-right",
  top: "bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 text-center",
  bottom: "top-[calc(100%+8px)] left-1/2 -translate-x-1/2 text-center",
} as const;

function CenterCircle({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-full shadow-[0_20px_50px_rgba(10,31,107,0.35)] ring-[10px] ring-white ${className}`}>
      <Image src="/images/services/industrial-technical-consultancy.webp" alt="" aria-hidden="true" fill sizes="270px" className="object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-royal-deep via-royal-dark/90 to-royal/70" />
      <div className="relative flex h-full flex-col items-center justify-center px-8 text-center text-white">
        <span className="font-mono text-label-sm uppercase tracking-wider text-royal-sky">Nevada Standard</span>
        <p className="mt-2 font-heading text-[24px] font-bold leading-[1.15]">
          Smart Engineering for Every <span className="text-royal-sky">Project.</span>
        </p>
        <span aria-hidden="true" className="mt-3 h-1 w-14 rounded-full bg-accent" />
      </div>
    </div>
  );
}

function NodeIcon({ icon }: { icon: string }) {
  return (
    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-royal shadow-[0_10px_28px_rgb(var(--c-royal)/0.18)] ring-2 ring-royal/15 transition-colors group-hover:bg-accent group-hover:text-on-accent">
      <Icon name={icon} size={20} />
    </span>
  );
}

export function ServicesOrbit() {
  return (
    <>
      {/* ── Orbit (xl+) ── */}
      <div className="relative mx-auto hidden xl:block" style={{ width: W, height: H }}>
        <SpinningRing className="group/orbit absolute inset-0" spinMs={15_000} turns={3} restMs={[10_000, 12_000]} startDelayMs={1_500} easing="cubic-bezier(.4,0,.15,1)">
          <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible">
            <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" style={{ stroke: "rgb(var(--c-royal))" }} strokeOpacity=".35" strokeWidth="2" />
            <ellipse cx={CX} cy={CY} rx={RX + 26} ry={RY + 26} fill="none" style={{ stroke: "rgb(var(--c-accent))" }} strokeOpacity=".45" strokeWidth="1.5" strokeDasharray="4 8" />
            {arcDots().map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r="5" style={{ fill: i % 2 ? "rgb(var(--c-accent))" : "rgb(var(--c-royal))" }} />
            ))}
          </svg>
          <ul>
            {nodes().map(({ s, x, y, side }) => (
              <li key={s.slug} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: x, top: y }}>
                <Link href={`/services/${s.slug}`} data-counter className="group relative block rounded-full">
                  <NodeIcon icon={s.icon} />
                  <span className={`absolute w-[118px] transition-opacity duration-500 group-data-[spinning=true]/orbit:opacity-0 ${labelPos[side]}`}>
                    <span className="block font-heading text-[13px] font-bold uppercase leading-tight text-royal-ink group-hover:underline">{s.shortTitle}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </SpinningRing>
        <CenterCircle className="absolute left-1/2 top-1/2 h-[270px] w-[270px] -translate-x-1/2 -translate-y-1/2" />
      </div>

      {/* ── Stacked fallback (below xl) ── */}
      <div className="xl:hidden">
        <CenterCircle className="mx-auto h-[240px] w-[240px]" />
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
          {services.map((s) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`} className="group flex flex-col items-center gap-3 text-center">
                <NodeIcon icon={s.icon} />
                <span className="font-heading text-[13px] font-bold uppercase leading-tight text-royal-ink group-hover:underline">{s.shortTitle}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
