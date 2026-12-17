"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";

type Slide = { src: string; alt: string; caption: string };

/**
 * Animated hero image panel (Tool-showroom style): large photo inside a curved mask, slow
 * Ken-Burns zoom, cross-fade every 5 s, prev/next arrow buttons and dot indicators.
 * Pauses on hover/focus, when the tab is hidden, and never auto-plays under reduced motion.
 */
export function HeroSlider({ slides }: { slides: readonly Slide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useRef(false);
  const count = slides.length;

  const go = useCallback((dir: number) => setIndex((i) => (i + dir + count) % count), [count]);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // Only the first photo loads with the page; the others are fetched once the page has finished
  // loading (well before the first slide change at 5 s), so they don't compete with it.
  const [loadRest, setLoadRest] = useState(false);
  useEffect(() => {
    const start = () => window.setTimeout(() => setLoadRest(true), 1200);
    if (document.readyState === "complete") {
      const t = start();
      return () => window.clearTimeout(t);
    }
    let t: number | undefined;
    const onLoad = () => (t = start());
    window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (paused || reduced.current || count < 2) return;
    const t = window.setInterval(() => {
      if (!document.hidden) go(1);
    }, 5000);
    return () => window.clearInterval(t);
  }, [paused, go, count]);

  return (
    <div
      className="relative h-full w-full"
      role="region"
      aria-roledescription="carousel"
      aria-label="Our work"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((s, i) => {
        const active = i === index;
        return (
          <div
            key={s.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}: ${s.caption}`}
            aria-hidden={!active}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${active ? "opacity-100" : "opacity-0"}`}
          >
            {i === 0 || loadRest || active ? (
              <Image
                src={s.src}
                alt={s.alt}
                fill
                priority={i === 0}
                fetchPriority={i === 0 ? "high" : "low"}
                sizes="(min-width: 1024px) 60vw, 100vw"
                quality={72}
                className={`object-cover ${active ? "motion-safe-loop animate-kenburns" : ""}`}
              />
            ) : null}
          </div>
        );
      })}

      {/* caption chip */}
      <p aria-live="polite" className="absolute bottom-6 left-[18%] z-10 hidden rounded-full bg-royal-deep/80 px-4 py-2 font-heading text-sm font-semibold uppercase tracking-wider text-white backdrop-blur sm:block lg:left-[22%]">
        <span className="mr-2 inline-block h-2 w-2 rounded-full bg-royal-sky" aria-hidden="true" />
        {slides[index].caption}
      </p>

      {/* arrows (template: dark prev + bright next, bottom-right) */}
      <div className="absolute bottom-6 right-4 z-10 flex gap-2 sm:right-6">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous photo"
          className="inline-flex h-12 w-12 items-center justify-center rounded-btn bg-royal-deep text-white shadow-header transition-colors hover:bg-royal-dark"
        >
          <Icon name="arrowRight" size={20} className="rotate-180" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next photo"
          className="inline-flex h-12 w-12 items-center justify-center rounded-btn bg-accent text-white shadow-header transition-colors hover:bg-accent-hover"
        >
          <Icon name="arrowRight" size={20} />
        </button>
      </div>

      {/* dots */}
      <div className="absolute bottom-[86px] right-6 z-10 flex gap-2">
        {slides.map((s, i) => (
          <button
            key={s.src}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show photo ${i + 1}: ${s.caption}`}
            aria-current={i === index}
            className={`h-2.5 rounded-full transition-all ${i === index ? "w-8 bg-white" : "w-2.5 bg-white/50 hover:bg-white/80"}`}
          />
        ))}
      </div>
    </div>
  );
}
