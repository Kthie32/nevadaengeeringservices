"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { SECTION_Y } from "@/components/home/HomeParts";

type Category = { slug: string; name: string; tagline: string; icon: string; image: { src: string; alt: string } };
type Product = { slug: string; name: string; category: string; image: { src: string; alt: string } };

/**
 * "QUALITY SUPPLIES FOR EVERY JOB" — the original animated poster (pedestal, glass light-column,
 * floating featured item, arc with splash-out discs, ripples and sparks), now driven by category:
 * the "What We Supply" list (left) and the orbit (right) are linked. Choosing a category on either
 * side bursts that category's items (up to four) onto the arc and highlights it in the list.
 * Cycles through categories on its own until the visitor interacts; no motion under reduced-motion.
 */

const MAX_ITEMS = 4;
const CYCLE_MS = 8000;

/** Icons for items that share one category photo (so each disc is still distinct). */
const PRODUCT_ICON: Record<string, string> = {
  "ball-and-roller-bearings": "bearing",
  "seals-and-gaskets": "droplet",
  "couplings-transmission-parts": "cog",
  "drive-belts-and-chains": "chain",
  "industrial-filters": "filter",
  "bolts-nuts-fasteners": "nut",
  "industrial-lubricants-greases": "droplet",
  "maintenance-consumables": "box",
  "cables-and-wiring-accessories": "cable",
  "switchgear-and-control": "plug",
  "electric-motors": "cog",
  "solar-panels": "solar",
  "solar-inverters-batteries": "battery",
  "welding-electrodes-consumables": "flame",
  "cutting-grinding-discs": "zap",
  "building-construction-materials": "bricks",
};
/** Transparent cut-out shown floating above the pedestal, where we have one. */
const CUTOUT: Record<string, { src: string; alt: string; w: number; h: number }> = {
  ppe: { src: "/images/products/ppe/safety-helmet-cutout.png", alt: "Yellow hard-shell safety helmet", w: 238, h: 183 },
};

const VB = 600;
const C = { x: 300, y: 330 };
const R = 250;
const pt = (deg: number, r = R) => {
  const a = (deg * Math.PI) / 180;
  return { x: C.x + r * Math.cos(a), y: C.y + r * Math.sin(a) };
};
const A0 = pt(145);
const A1 = pt(35);
const ARC = `M ${A0.x} ${A0.y} A ${R} ${R} 0 1 1 ${A1.x} ${A1.y}`;
/** Disc positions along the arc (152° → 388°, i.e. left → top → right) for n items. */
const arcDegrees = (n: number) => (n <= 1 ? [270] : Array.from({ length: n }, (_, i) => 152 + (236 * i) / (n - 1)));

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });
const BURST_START = 0.15;
const BURST_STEP = 0.12;
const SPLASH_GAP = 1.4;
const SPARK_ANGLES = [0, 60, 120, 180, 240, 300];

function Visual({ cat, items }: { cat: Category; items: Product[] }) {
  const degs = arcDegrees(items.length);
  const distinctPhotos = new Set(items.map((p) => p.image.src)).size === items.length;
  const mids = degs.slice(1).map((d, i) => (d + degs[i]) / 2);
  const cut = CUTOUT[cat.slug];

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px] [container-type:inline-size]">
      {/* soft halo + slowly rotating dashed ring */}
      <div aria-hidden="true" className="absolute left-1/2 top-[55%] aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#FFFFFF_0%,rgb(var(--c-mist))_55%,rgba(238,240,255,0)_72%)]" />
      <svg aria-hidden="true" viewBox={`0 0 ${VB} ${VB}`} className="absolute inset-0 h-full w-full">
        <g className="motion-safe-loop origin-[300px_330px] animate-spin-slow">
          <circle cx={C.x} cy={C.y} r={R - 40} fill="none" style={{ stroke: "rgb(var(--c-royal))" }} strokeOpacity=".18" strokeWidth="1.5" strokeDasharray="2 10" />
        </g>
        <circle cx={C.x} cy={C.y} r={R - 85} fill="none" style={{ stroke: "rgb(var(--c-royal))" }} strokeOpacity=".06" strokeWidth="26" />
        {/* arc + flowing gold highlight */}
        <path d={ARC} fill="none" style={{ stroke: "rgb(var(--c-royal))" }} strokeWidth="2.5" />
        <path d={ARC} fill="none" style={{ stroke: "rgb(var(--c-accent))" }} strokeWidth="3" strokeDasharray="18 182" className="motion-safe-loop animate-dash" />
        {mids.map((d) => {
          const p = pt(d);
          return <circle key={d} cx={p.x} cy={p.y} r="6" style={{ fill: "rgb(var(--c-royal))" }} />;
        })}
      </svg>

      {/* ── Pedestal (stacked discs with glowing gold rims) ── */}
      <div aria-hidden="true" className="absolute bottom-[3%] left-1/2 h-[15%] w-[82%] -translate-x-1/2 rounded-[50%] border border-royal/10 bg-[radial-gradient(ellipse,rgb(var(--c-royal-light)/0.18),rgba(238,240,255,0)_70%)]" />
      <div aria-hidden="true" className="motion-safe-loop absolute bottom-[6%] left-[17%] h-[11%] w-[66%] animate-glow rounded-[50%] border-2 border-accent/50 shadow-[0_0_40px_rgb(var(--c-accent)/0.45)]" />
      <div aria-hidden="true" className="absolute bottom-[9%] left-1/2 h-[10%] w-[54%] -translate-x-1/2 rounded-[50%] bg-gradient-to-b from-royal-light via-royal to-royal-deep shadow-[0_16px_30px_rgba(10,31,107,0.45)]" />
      <div aria-hidden="true" className="absolute bottom-[13.5%] left-1/2 h-[9%] w-[46%] -translate-x-1/2 rounded-[50%] border-t-2 border-accent bg-gradient-to-b from-royal-light to-royal-dark" />
      <div aria-hidden="true" className="absolute bottom-[17.5%] left-1/2 h-[8%] w-[38%] -translate-x-1/2 rounded-[50%] border-t-2 border-accent bg-gradient-to-b from-royal to-royal-deep shadow-[0_0_24px_rgb(var(--c-accent)/0.55)]" />

      {/* ── Glass light-column ── */}
      <div aria-hidden="true" className="absolute bottom-[22%] left-1/2 h-[30%] w-[30%] -translate-x-1/2 rounded-t-[40%] border-x border-white/70 bg-gradient-to-t from-white/70 via-white/25 to-transparent backdrop-blur-[1px]" />
      <div aria-hidden="true" className="motion-safe-loop absolute bottom-[22%] left-1/2 h-[30%] w-[10%] -translate-x-1/2 animate-beam bg-gradient-to-t from-accent/70 via-accent/30 to-transparent blur-md" />

      {/* ── Featured item for this category, floating ── */}
      <Link key={`f-${cat.slug}`} href={`/products?category=${cat.slug}`} className="group absolute bottom-[38%] left-1/2 w-[36%] -translate-x-1/2">
        <span className="block animate-pop-in">
          <span className="motion-safe-loop block animate-float">
            {cut ? (
              <Image src={cut.src} alt={cut.alt} width={cut.w} height={cut.h} className="h-auto w-full drop-shadow-[0_22px_22px_rgba(10,31,107,0.35)] transition-transform duration-300 group-hover:scale-105" />
            ) : (
              <span className="relative mx-auto block aspect-square w-[88%] overflow-hidden rounded-full border-4 border-white shadow-[0_22px_30px_rgba(10,31,107,0.35)] ring-2 ring-accent/60 transition-transform duration-300 group-hover:scale-105">
                <Image src={cat.image.src} alt={cat.image.alt} fill sizes="200px" className="object-cover" />
              </span>
            )}
          </span>
        </span>
        <span className="sr-only">{cat.name} — browse this category</span>
      </Link>

      {/* ── This category's items on the arc (burst out on every change) ── */}
      <ul key={`n-${cat.slug}`}>
        {items.map((product, i) => {
          const p = pt(degs[i]);
          const burst = {
            "--sx": `${((C.x - p.x) / VB) * 100}cqw`,
            "--sy": `${((C.y - 40 - p.y) / VB) * 100}cqw`,
          } as CSSProperties;
          const splashAt = BURST_START + 1.4 + i * SPLASH_GAP;
          return (
            <li key={product.slug} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${(p.x / VB) * 100}%`, top: `${(p.y / VB) * 100}%` }}>
              <div className="animate-splash-out" style={{ ...burst, ...delay(BURST_START + i * BURST_STEP) }}>
                <Link href={`/quote?product=${product.slug}`} className="group flex flex-col items-center">
                  <span className="relative inline-flex">
                    <span aria-hidden="true" className="motion-safe-loop pointer-events-none absolute inset-0 animate-ripple rounded-full border-4 border-accent" style={delay(splashAt)} />
                    <span aria-hidden="true" className="motion-safe-loop pointer-events-none absolute inset-0 animate-ripple rounded-full border-2 border-royal-light" style={delay(splashAt + 0.18)} />
                    {SPARK_ANGLES.map((a) => (
                      <span
                        key={a}
                        aria-hidden="true"
                        className="motion-safe-loop pointer-events-none absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 animate-spark rounded-full bg-accent shadow-[0_0_10px_rgb(var(--c-accent))]"
                        style={{ ...delay(splashAt), "--a": `${a + i * 17}deg` } as CSSProperties}
                      />
                    ))}
                    <span className="motion-safe-loop inline-flex animate-bob" style={delay(i * 0.6)}>
                      <span
                        className="motion-safe-loop inline-flex animate-splash-bounce items-center justify-center rounded-full bg-gradient-to-br from-royal-light via-royal to-royal-deep p-[6px] shadow-[0_12px_26px_rgba(10,31,107,0.38)] ring-4 ring-white"
                        style={delay(splashAt)}
                      >
                        <span className="relative inline-flex h-[44px] w-[44px] items-center justify-center overflow-hidden rounded-full bg-white text-royal sm:h-[54px] sm:w-[54px]">
                          {distinctPhotos ? (
                            <Image src={product.image.src} alt="" fill sizes="54px" className="object-cover transition-transform duration-300 group-hover:scale-110" />
                          ) : (
                            <Icon name={PRODUCT_ICON[product.slug] ?? cat.icon} size={20} className="transition-transform duration-300 group-hover:scale-110" />
                          )}
                        </span>
                      </span>
                    </span>
                  </span>
                  <span className="mt-2 w-[92px] text-center font-heading text-[11px] font-bold uppercase leading-tight tracking-wide text-royal-ink group-hover:text-accent-hover sm:w-[120px] sm:text-[13px]">
                    {product.name}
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

export function ProductsShowcase({ categories, products }: { categories: Category[]; products: Product[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touched, setTouched] = useState(false);
  const reduced = useRef(false);
  const n = categories.length;

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (paused || touched || reduced.current || n < 2) return;
    const t = window.setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % n);
    }, CYCLE_MS);
    return () => window.clearInterval(t);
  }, [paused, touched, n]);

  const pick = useCallback(
    (i: number) => {
      setTouched(true);
      setActive(((i % n) + n) % n);
    },
    [n],
  );

  if (!n) return null;
  const cat = categories[active];
  const items = products.filter((p) => p.category === cat.slug).slice(0, MAX_ITEMS);
  const dots = { backgroundImage: "radial-gradient(rgb(var(--c-royal) / 0.35) 1.6px, transparent 1.8px)", backgroundSize: "12px 12px" };

  return (
    <section
      aria-labelledby="products-heading"
      className={`relative isolate overflow-hidden border-t border-line bg-white ${SECTION_Y}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* poster decorations: dot field top-left, soft ring top-right, fine wave lines bottom-right */}
      <div aria-hidden="true" className="absolute left-0 top-0 -z-10 h-28 w-56 [mask-image:linear-gradient(to_bottom_right,black,transparent)]" style={dots} />
      <div aria-hidden="true" className="absolute -right-40 -top-40 -z-10 h-96 w-96 rounded-full border-[40px] border-royal-tint" />
      <svg aria-hidden="true" viewBox="0 0 400 200" className="absolute -bottom-4 right-0 -z-10 hidden w-[460px] text-royal/10 lg:block">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={`M0 ${200 - i * 6} C 120 ${150 - i * 8}, 260 ${210 - i * 10}, 400 ${120 - i * 9}`} fill="none" stroke="currentColor" strokeWidth="1" />
        ))}
      </svg>

      <Reveal className="container grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
        {/* ── Left: headline + What We Supply (selects the category) ── */}
        <div>
          <p data-anim className="heading-eyebrow animate-fade-up" style={delay(0)}>
            Products &amp; Industrial Supplies
          </p>
          <h2 id="products-heading" data-anim className="heading-section animate-fade-up text-royal-ink" style={delay(0.08)}>
            Quality Supplies for Every Job
          </h2>
          <p data-anim className="mt-4 max-w-lg animate-fade-up text-body-md text-ink-muted" style={delay(0.36)}>
            We supply and distribute high-grade <strong className="font-semibold text-royal-ink">mechanical spares</strong>,{" "}
            <strong className="font-semibold text-royal-ink">electrical gear</strong> and <strong className="font-semibold text-royal-ink">safety equipment</strong> — sourced
            for your operation and quoted to your needs.
          </p>

          <div data-anim className="relative mt-8 max-w-lg animate-fade-up rounded-2xl border border-line bg-white/80 px-3 pb-3 pt-7 shadow-[0_12px_30px_rgb(var(--c-royal)/0.08)]" style={delay(0.44)}>
            <h3 className="absolute -top-4 left-5 rounded-t-lg rounded-br-lg bg-royal px-5 py-2 font-heading text-label-lg font-bold text-white">What We Supply</h3>
            <ul className="flex flex-col" role="tablist" aria-label="Supply categories">
              {categories.map((c, i) => {
                const on = i === active;
                return (
                  <li key={c.slug} role="presentation">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={on}
                      aria-controls="supply-orbit"
                      onClick={() => pick(i)}
                      className={`relative flex w-full items-center gap-4 rounded-xl px-3 py-2 text-left transition-all duration-300 ${on ? "bg-mist shadow-sm" : "hover:bg-surface"}`}
                    >
                      <span aria-hidden="true" className={`absolute inset-y-2 left-0 w-1 rounded-r-full bg-accent transition-transform duration-300 ${on ? "scale-y-100" : "scale-y-0"}`} />
                      <span
                        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-[0_6px_16px_rgb(var(--c-royal)/0.3)] transition-all duration-300 ${
                          on ? "scale-110 bg-accent text-on-accent" : "bg-gradient-to-br from-royal-light via-royal to-royal-deep text-white"
                        }`}
                      >
                        <Icon name={c.icon} size={16} />
                      </span>
                      <span>
                        <span className={`block font-heading text-label-lg font-bold uppercase tracking-wide ${on ? "text-royal-ink" : "text-royal"}`}>{c.name}</span>
                        <span className="block text-label-sm text-ink-muted">{c.tagline}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* ── Right: the animated orbit for the chosen category ── */}
        <div id="supply-orbit" role="tabpanel" aria-label={`${cat.name} — items we supply`}>
          <p aria-live="polite" className="mb-1 text-center font-mono text-label-sm uppercase tracking-wider text-royal-light">
            {cat.name} · {items.length} {items.length === 1 ? "item" : "items"}
          </p>
          <div data-anim className="animate-fade-up" style={delay(0.15)}>
            <Visual cat={cat} items={items} />
          </div>

          {/* controls (also move the list on the left) */}
          <div className="relative z-10 -mt-4 flex items-center justify-center gap-3">
            <button type="button" onClick={() => pick(active - 1)} aria-label="Previous category" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-royal shadow-sm transition-colors hover:border-royal">
              <Icon name="arrowRight" size={16} className="rotate-180" />
            </button>
            <span className="flex gap-1.5" aria-hidden="true">
              {categories.map((c, i) => (
                <span key={c.slug} className={`h-2 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-accent" : "w-2 bg-line"}`} />
              ))}
            </span>
            <button type="button" onClick={() => pick(active + 1)} aria-label="Next category" className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent text-on-accent shadow-sm transition-colors hover:bg-accent-hover">
              <Icon name="arrowRight" size={16} />
            </button>
          </div>

          {/* banner card */}
          <div className="relative z-10 mt-5 px-2">
            <Link
              href={`/products?category=${cat.slug}`}
              className="group relative mx-auto flex max-w-lg items-center gap-5 overflow-hidden rounded-2xl bg-gradient-to-r from-royal-deep via-royal to-royal-dark px-6 py-4 text-white shadow-[0_16px_36px_rgb(var(--c-royal)/0.4)] ring-1 ring-white/20"
            >
              <span aria-hidden="true" className="motion-safe-loop pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              <Icon name="award" size={26} className="relative shrink-0 text-accent" strokeWidth={1.4} />
              <span className="relative">
                <span className="block text-label-sm text-white/70">Right Parts. Right Time.</span>
                <span className="flex items-center gap-2 font-heading text-title-lg font-bold">
                  Browse {cat.name} <Icon name="arrowRight" size={18} className="shrink-0 text-accent transition-transform group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </div>
          <p className="mt-3 text-center text-label-sm text-ink-muted">
            Can&apos;t find a part?{" "}
            <Link href="/quote" className="font-semibold text-royal underline hover:opacity-80">
              Send us the part number for a quote
            </Link>{" "}
            or see <Link href="/products" className="font-semibold text-royal underline hover:opacity-80">all products</Link>.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
