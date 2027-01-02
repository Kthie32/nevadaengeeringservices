"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CountUp } from "@/components/shared/CountUp";
import { Icon } from "@/components/shared/Icon";

type Slide = { src: string; alt: string; caption: string };
type Stat = { value: string | number; label: string };
type Anchor = { href: string; icon: string; label: string };

/**
 * HOME HERO — "Refined landing" design: navy blueprint grid, gold rule beside the headline,
 * 3-figure proof strip, and a photo stage with caption, prev/next and a discipline quick-switch.
 * Auto-advances every 6 s (paused on hover/focus, hidden tab, or reduced motion).
 */
export function HeroBlueprint({
  eyebrow,
  copy,
  slides,
  stats,
  anchors,
}: {
  eyebrow: string;
  copy: string;
  slides: readonly Slide[];
  stats: Stat[];
  anchors: Anchor[];
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useRef(false);
  const count = slides.length;
  const go = useCallback((dir: number) => setIndex((i) => (i + dir + count) % count), [count]);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (paused || reduced.current || count < 2) return;
    const t = window.setInterval(() => {
      if (!document.hidden) go(1);
    }, 6000);
    return () => window.clearInterval(t);
  }, [paused, go, count]);

  const active = slides[index];

  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden bg-royal-deep text-white">
      {/* blueprint grid + watermark shield */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(218,226,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(218,226,255,0.08)_1px,transparent_1px)] [background-size:36px_36px]"
      />
      <svg aria-hidden="true" viewBox="0 0 64 64" className="absolute -right-24 -top-16 -z-10 hidden h-[400px] w-[400px] opacity-[0.05] lg:block">
        <path d="M32 4L10 12v18c0 14.5 9.4 26.8 22 30 12.6-3.2 22-15.5 22-30V12L32 4z" fill="#fff" />
        <circle cx="32" cy="31" r="14" fill="none" stroke="rgb(var(--c-accent))" strokeWidth="5" strokeDasharray="4 2.5" />
      </svg>

      <div className="container grid items-center gap-8 py-8 lg:grid-cols-12 lg:py-10">
        {/* ── Editorial column ── */}
        <div className="flex gap-5 lg:col-span-6">
          <span aria-hidden="true" className="w-1.5 shrink-0 origin-top animate-[grow-y_.9s_cubic-bezier(.2,.7,.2,1)_both] rounded-full bg-accent" />
          <div className="flex flex-col gap-4">
            <div data-anim className="flex animate-fade-up flex-wrap items-center gap-3">
              <span className="w-fit rounded-full bg-accent px-3 py-1 font-mono text-label-sm uppercase tracking-wider text-on-accent">{eyebrow}</span>
              <span className="font-mono text-label-sm text-white/70">Uganda</span>
            </div>

            <h1 id="hero-heading" className="font-heading text-[30px] font-bold leading-[1.12] text-white sm:text-[36px] lg:text-[42px]">
              <span data-anim className="block animate-slide-in-left" style={{ animationDelay: "0.05s" }}>Smart Engineering.</span>
              <span data-anim className="block animate-slide-in-left" style={{ animationDelay: "0.2s" }}>Reliable Solutions.</span>
              <span data-anim className="block animate-slide-in-left text-royal-sky" style={{ animationDelay: "0.35s" }}>Across Uganda.</span>
            </h1>

            <p data-anim className="max-w-xl animate-fade-up text-body-md text-white/80" style={{ animationDelay: "0.45s" }}>{copy}</p>

            <div data-anim className="flex animate-fade-up flex-wrap items-center gap-3 pt-1" style={{ animationDelay: "0.6s" }}>
              <Link href="/quote" className="inline-flex h-11 items-center gap-2 rounded-btn bg-accent px-6 text-label-lg font-semibold text-on-accent transition-colors hover:bg-accent-hover">
                Get Free Quote <Icon name="arrowRight" size={18} />
              </Link>
              <Link href="/services" className="inline-flex h-11 items-center gap-2 rounded-btn border border-white/25 bg-white/5 px-6 text-label-lg font-semibold text-white transition-colors hover:bg-white/10">
                Explore Our Services
              </Link>
            </div>

            {/* proof strip */}
            <dl data-anim className="grid animate-fade-up grid-cols-3 gap-4 border-t border-white/15 pt-4" style={{ animationDelay: "0.75s" }}>
              {stats.map((s, i) => (
                <div key={s.label} className={`flex flex-col-reverse ${i ? "border-l border-white/15 pl-4" : ""}`}>
                  <dt className="text-label-sm text-white/70">{s.label}</dt>
                  <dd className={`font-heading text-title-lg font-bold tabular-nums ${i ? "text-white" : "text-royal-sky"}`}>
                    {typeof s.value === "number" ? <CountUp value={s.value} /> : s.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* ── Photo stage ── */}
        <div
          data-anim
          className="flex animate-fade-up flex-col gap-3 lg:col-span-6"
          style={{ animationDelay: "0.3s" }}
          role="region"
          aria-roledescription="carousel"
          aria-label="Our work"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div className="relative overflow-hidden rounded-xl border border-white/15 bg-royal shadow-xl">
            <span className="motion-safe-loop absolute left-3 top-3 z-10 inline-flex animate-bob items-center gap-1.5 rounded-full bg-white px-3 py-1 text-label-sm font-semibold text-royal-ink shadow-md">
              <Icon name="shield" size={16} /> NGO &amp; Industrial Partner
            </span>

            <div className="relative h-52 sm:h-64 lg:h-[272px]">
              {slides.map((s, i) => (
                <Image
                  key={s.src}
                  src={s.src}
                  alt={s.alt}
                  fill
                  priority={i === 0}
                  sizes="(min-width: 1024px) 600px, 100vw"
                  quality={72}
                  aria-hidden={i !== index}
                  className={`object-cover transition-opacity duration-1000 ${i === index ? "motion-safe-loop animate-kenburns opacity-100" : "opacity-0"}`}
                />
              ))}
            </div>

            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-royal-deep via-royal-deep/90 to-transparent p-4 pt-12">
              <p aria-live="polite" className="flex min-w-0 flex-col gap-1">
                <span className="w-fit rounded bg-accent px-2 py-0.5 font-mono text-label-sm uppercase text-on-accent">{active.caption}</span>
                <span className="truncate text-body-md text-white/90">{active.alt}</span>
              </p>
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous photo"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-royal text-white transition-colors hover:bg-royal-dark"
                >
                  <Icon name="arrowRight" size={16} className="rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next photo"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent text-on-accent transition-colors hover:bg-accent-hover"
                >
                  <Icon name="arrowRight" size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* discipline quick-switch */}
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(count, 5)}, minmax(0, 1fr))` }}>
            {slides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                onClick={() => setIndex(i)}
                aria-current={i === index}
                aria-label={`Show ${s.caption}`}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                  i === index ? "border-accent bg-white/10" : "border-white/15 bg-white/5 hover:border-white/40"
                }`}
              >
                <span className={`font-mono text-label-sm ${i === index ? "text-royal-sky" : "text-white/60"}`}>{String(i + 1).padStart(2, "0")}</span>
                <span className={`truncate text-label-sm font-semibold ${i === index ? "text-white" : "text-white/70"}`}>{s.caption.split(/[ &]/)[0]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* discipline anchor strip */}
      <div className="border-t border-white/15 bg-royal/95">
        <ul className="container grid grid-cols-2 gap-3 py-2.5 lg:grid-cols-4">
          {anchors.map((a) => (
            <li key={a.href}>
              <Link href={a.href} className="flex items-center gap-2.5 text-label-sm font-semibold text-white/75 transition-colors hover:text-white">
                <Icon name={a.icon} size={18} className="shrink-0 text-royal-sky" />
                {a.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
