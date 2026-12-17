import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { getProduct, productCategories } from "@/content/products";

/**
 * "QUALITY SUPPLIES FOR EVERY JOB" — faithful to the Leontra "We Build Digital Advantage" poster:
 *  LEFT : blue tag pill · thin/bold three-line headline · short rule · highlighted intro ·
 *         "What We Supply" box (icon disc + caps title + tagline rows)
 *  RIGHT: big soft halo · arc with dots carrying 5 blue node discs (product photos inside) ·
 *         glass light-column on a stacked glowing pedestal with the featured product floating above ·
 *         blue banner card overlapping the pedestal base.
 *  MOTION: product floats, light beam + pedestal rim pulse, halo ring rotates, arc dash flows,
 *         nodes bob (staggered); on scroll-in the text fades up and nodes pop in.
 *         All motion is disabled under prefers-reduced-motion.
 */

const VB = 600;
const C = { x: 300, y: 330 };
const R = 250;
const arcNodes = [
  { slug: "safety-harness", deg: 152, label: "Safety Harness" },
  { slug: "safety-goggles", deg: 208, label: "Safety Goggles" },
  { slug: "safety-boots", deg: 270, label: "Safety Boots" },
  { slug: "safety-gloves", deg: 332, label: "Safety Gloves" },
  { slug: "respirator", deg: 28, label: "Respirator" },
];
const pt = (deg: number, r = R) => {
  const a = (deg * Math.PI) / 180;
  return { x: C.x + r * Math.cos(a), y: C.y + r * Math.sin(a) };
};
const A0 = pt(145);
const A1 = pt(35);
const ARC = `M ${A0.x} ${A0.y} A ${R} ${R} 0 1 1 ${A1.x} ${A1.y}`;

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

/* Splash timing: discs burst out on scroll-in, then one disc "splashes" (bounce + ripples + sparks)
   every SPLASH_GAP seconds in turn, on a 7 s loop (matches the 7 s keyframes in tailwind.config). */
const BURST_START = 0.25;
const BURST_STEP = 0.12;
const SPLASH_GAP = 1.4;
const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];

function Visual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[600px] [container-type:inline-size]">
      {/* soft halo + slowly rotating dashed ring */}
      <div aria-hidden="true" className="absolute left-1/2 top-[55%] aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#FFFFFF_0%,#EEF3FD_55%,rgba(238,243,253,0)_72%)]" />
      <svg aria-hidden="true" viewBox={`0 0 ${VB} ${VB}`} className="absolute inset-0 h-full w-full">
        <g className="motion-safe-loop origin-[300px_330px] animate-spin-slow">
          <circle cx={C.x} cy={C.y} r={R - 40} fill="none" stroke="#2563EB" strokeOpacity=".14" strokeWidth="1.5" strokeDasharray="2 10" />
        </g>
        <circle cx={C.x} cy={C.y} r={R - 85} fill="none" stroke="#2563EB" strokeOpacity=".07" strokeWidth="26" />
        {/* arc + flowing highlight */}
        <path d={ARC} fill="none" stroke="#1F45C4" strokeWidth="2.5" />
        <path d={ARC} fill="none" stroke="#7DB4FF" strokeWidth="3" strokeDasharray="18 182" className="motion-safe-loop animate-dash" />
        {[180, 239, 301, 360].map((d) => {
          const p = pt(d);
          return <circle key={d} cx={p.x} cy={p.y} r="6" fill="#1F45C4" />;
        })}
      </svg>

      {/* ── Pedestal (stacked discs with glowing rims) ── */}
      <div aria-hidden="true" className="absolute bottom-[3%] left-1/2 h-[15%] w-[82%] -translate-x-1/2 rounded-[50%] border border-royal/10 bg-[radial-gradient(ellipse,rgba(58,107,240,0.18),rgba(238,243,253,0)_70%)]" />
      <div aria-hidden="true" className="motion-safe-loop absolute bottom-[6%] left-1/2 h-[11%] w-[66%] -translate-x-1/2 animate-glow rounded-[50%] border-2 border-royal-sky/50 shadow-[0_0_40px_rgba(125,180,255,0.55)]" />
      <div aria-hidden="true" className="absolute bottom-[9%] left-1/2 h-[10%] w-[54%] -translate-x-1/2 rounded-[50%] bg-gradient-to-b from-royal-bright via-royal-dark to-royal-deep shadow-[0_16px_30px_rgba(10,31,107,0.45)]" />
      <div aria-hidden="true" className="absolute bottom-[13.5%] left-1/2 h-[9%] w-[46%] -translate-x-1/2 rounded-[50%] border-t-2 border-royal-sky bg-gradient-to-b from-royal-light to-royal-dark" />
      <div aria-hidden="true" className="absolute bottom-[17.5%] left-1/2 h-[8%] w-[38%] -translate-x-1/2 rounded-[50%] border-t-2 border-royal-sky bg-gradient-to-b from-royal-bright to-royal shadow-[0_0_24px_rgba(125,180,255,0.7)]" />

      {/* ── Glass light-column ── */}
      <div aria-hidden="true" className="absolute bottom-[22%] left-1/2 h-[30%] w-[30%] -translate-x-1/2 rounded-t-[40%] border-x border-white/70 bg-gradient-to-t from-white/70 via-white/25 to-transparent backdrop-blur-[1px]" />
      <div aria-hidden="true" className="motion-safe-loop absolute bottom-[22%] left-1/2 h-[30%] w-[10%] -translate-x-1/2 animate-beam bg-gradient-to-t from-royal-sky via-royal-sky/40 to-transparent blur-md" />

      {/* ── Featured product, floating ── */}
      <Link href="/products?category=ppe" className="group absolute bottom-[38%] left-1/2 w-[40%] -translate-x-1/2">
        <span className="motion-safe-loop block animate-float">
          <Image
            src="/images/products/ppe/safety-helmet-cutout.png"
            alt="Yellow hard-shell safety helmet"
            width={238}
            height={183}
            className="h-auto w-full drop-shadow-[0_22px_22px_rgba(10,31,107,0.35)] transition-transform duration-300 group-hover:scale-105"
          />
        </span>
        <span className="sr-only">Safety Helmet — browse personal protective equipment</span>
      </Link>

      {/* ── Product nodes on the arc ── */}
      <ul>
        {arcNodes.map(({ slug, deg, label }, i) => {
          const product = getProduct(slug);
          if (!product) return null;
          const p = pt(deg);
          // Vector from this disc back to the centre (helmet), as a share of the visual's width.
          const burst = {
            "--sx": `${((C.x - p.x) / VB) * 100}cqw`,
            "--sy": `${((C.y - 40 - p.y) / VB) * 100}cqw`,
          } as CSSProperties;
          const splashAt = BURST_START + 1.4 + i * SPLASH_GAP; // first recurring splash after the burst lands
          return (
            <li key={slug} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${(p.x / VB) * 100}%`, top: `${(p.y / VB) * 100}%` }}>
              <div data-anim className="animate-splash-out" style={{ ...burst, ...delay(BURST_START + i * BURST_STEP) }}>
                <Link href={`/quote?product=${product.slug}`} className="group flex flex-col items-center">
                  <span className="relative inline-flex">
                    {/* splash: two ripple rings + spark dots, repeating */}
                    <span aria-hidden="true" className="motion-safe-loop pointer-events-none absolute inset-0 animate-ripple rounded-full border-4 border-royal-bright" style={delay(splashAt)} />
                    <span aria-hidden="true" className="motion-safe-loop pointer-events-none absolute inset-0 animate-ripple rounded-full border-2 border-royal-sky" style={delay(splashAt + 0.18)} />
                    {SPARK_ANGLES.map((a) => (
                      <span
                        key={a}
                        aria-hidden="true"
                        className="motion-safe-loop pointer-events-none absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 animate-spark rounded-full bg-royal-sky shadow-[0_0_10px_#7DB4FF]"
                        style={{ ...delay(splashAt), "--a": `${a + i * 17}deg` } as CSSProperties}
                      />
                    ))}
                    <span className="motion-safe-loop inline-flex animate-bob" style={delay(i * 0.6)}>
                      <span
                        className="motion-safe-loop inline-flex animate-splash-bounce items-center justify-center rounded-full bg-gradient-to-br from-royal-light via-royal to-royal-deep p-[7px] shadow-[0_12px_26px_rgba(10,31,107,0.38)] ring-4 ring-white"
                        style={delay(splashAt)}
                      >
                        <span className="relative block h-[58px] w-[58px] overflow-hidden rounded-full bg-white sm:h-[74px] sm:w-[74px]">
                          <Image src={product.image.src} alt={product.image.alt} fill sizes="74px" className="object-cover transition-transform duration-300 group-hover:scale-110" />
                        </span>
                      </span>
                    </span>
                  </span>
                  <span className="mt-2 w-[84px] text-center font-heading text-[12px] font-bold uppercase leading-tight tracking-wide text-royal-ink group-hover:text-royal-bright sm:w-auto sm:whitespace-nowrap sm:text-[15px]">
                    {label}
                  </span>
                  <span className="sr-only"> — request a quote</span>
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ProductsShowcase() {
  const dots = { backgroundImage: "radial-gradient(#2563EB 1.6px, transparent 1.8px)", backgroundSize: "12px 12px" };

  return (
    <section aria-labelledby="products-heading" className="relative isolate overflow-hidden bg-white py-10 lg:py-14">
      {/* poster decorations: dot field top-left, soft arc top-right, fine wave lines bottom-right */}
      <div aria-hidden="true" className="absolute left-0 top-0 -z-10 h-28 w-56 opacity-40 [mask-image:linear-gradient(to_bottom_right,black,transparent)]" style={dots} />
      <div aria-hidden="true" className="absolute -right-40 -top-40 -z-10 h-96 w-96 rounded-full border-[40px] border-royal-tint" />
      <svg aria-hidden="true" viewBox="0 0 400 200" className="absolute -bottom-4 right-0 -z-10 hidden w-[460px] text-royal/15 lg:block">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M0 ${200 - i * 6} C 120 ${150 - i * 8}, 260 ${210 - i * 10}, 400 ${120 - i * 9}`} fill="none" stroke="currentColor" strokeWidth="1" />
        ))}
      </svg>

      <Reveal className="container grid items-center gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-8">
        {/* ── Left ── */}
        <div>
          <p data-anim className="inline-block animate-fade-up rounded-r-full rounded-tl-lg bg-royal px-5 py-2 font-heading text-sm font-bold uppercase tracking-wider text-white" style={delay(0)}>
            Products & Industrial Supplies
          </p>
          <h2 id="products-heading" className="mt-6 font-body uppercase leading-[0.95] tracking-tight">
            <span data-anim className="block animate-splash-text text-[38px] font-normal text-[#1E2230] sm:text-[56px]" style={delay(0.08)}>
              Quality
            </span>
            <span data-anim className="block animate-splash-text text-[48px] font-extrabold text-royal sm:text-[72px]" style={delay(0.16)}>
              Supplies
            </span>
            <span data-anim className="block animate-splash-text text-[34px] font-extrabold text-royal sm:text-[52px]" style={delay(0.24)}>
              For Every Job.
            </span>
          </h2>
          <span data-anim aria-hidden="true" className="mt-6 block h-1 w-16 animate-fade-up rounded-full bg-royal" style={delay(0.3)} />
          <p data-anim className="mt-6 max-w-lg animate-fade-up text-lg leading-relaxed text-[#1E2230]" style={delay(0.36)}>
            We supply and distribute high-grade <strong className="font-semibold text-royal">mechanical spares</strong>,{" "}
            <strong className="font-semibold text-royal">electrical gear</strong> and <strong className="font-semibold text-royal">safety equipment</strong> —
            sourced for your operation and quoted to your needs.
          </p>

          {/* What We Supply box */}
          <div data-anim className="relative mt-7 max-w-lg animate-fade-up rounded-2xl border border-royal/15 bg-white/80 px-5 pb-4 pt-8 shadow-[0_12px_30px_rgba(31,69,196,0.08)]" style={delay(0.44)}>
            <h3 className="absolute -top-4 left-5 rounded-t-lg rounded-br-lg bg-royal px-5 py-2 font-heading text-base font-bold text-white">What We Supply</h3>
            <ul className="divide-y divide-royal/15">
              {productCategories.map((c, i) => (
                <li key={c.slug} data-anim className="animate-fade-up" style={delay(0.5 + i * 0.06)}>
                  <Link href={`/products?category=${c.slug}`} className="group flex items-center gap-4 py-2.5">
                    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-royal-light via-royal to-royal-deep text-white shadow-[0_6px_16px_rgba(31,69,196,0.35)] transition-transform group-hover:scale-110">
                      <Icon name={c.icon} size={22} />
                    </span>
                    <span>
                      <span className="block font-heading text-[15px] font-bold uppercase tracking-wide text-royal group-hover:underline">{c.name}</span>
                      <span className="block text-sm text-[#1E2230]">{c.tagline}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── Right ── */}
        <div>
          <div data-anim className="animate-fade-up" style={delay(0.15)}>
            <Visual />
          </div>
          {/* Banner card overlapping the pedestal base (poster: "Your Vision. Our Technology.") */}
          <div data-anim className="relative z-10 -mt-10 animate-fade-up px-2 sm:-mt-14" style={delay(0.6)}>
            <Link
              href="/products"
              className="group relative mx-auto flex max-w-xl items-center gap-5 overflow-hidden rounded-2xl bg-gradient-to-r from-royal-dark via-royal to-royal-bright px-6 py-5 text-white shadow-[0_16px_36px_rgba(31,69,196,0.4)] ring-1 ring-white/20"
            >
              <span aria-hidden="true" className="motion-safe-loop pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-white/25 to-transparent" />
              <Icon name="award" size={56} className="relative shrink-0" strokeWidth={1.4} />
              <span className="relative text-xl leading-snug sm:text-[26px]">
                <span className="block font-light">Right Parts. Right Time.</span>
                <span className="flex items-center gap-2 font-bold text-royal-sky">
                  Browse All Products <Icon name="arrowRight" size={22} className="transition-transform group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </div>
          <p className="mt-4 text-center text-sm text-ink-muted">
            Can&apos;t find a part?{" "}
            <Link href="/quote" className="font-semibold text-royal hover:underline">
              Send us the part number for a quote
            </Link>{" "}
            and we&apos;ll source it for you.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
