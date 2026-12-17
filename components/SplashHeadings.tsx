"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Site-wide "text splash": every section heading (h2 in <main>) splashes in as it scrolls into view —
 * blurred and spread out, then snapping together with a small bounce. Headings made of several block
 * lines (e.g. "Tailored / Solutions.") splash line by line.
 *
 * Progressive enhancement: headings are fully visible in the server HTML. Only headings still below
 * the fold when the page loads are hidden and animated, so nothing visible ever flickers. Skipped for
 * reduced-motion users, for headings marked `data-no-splash`, and for headings that already animate
 * their own lines (`data-anim`).
 */
export function SplashHeadings() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const targetsOf = new Map<Element, HTMLElement[]>();
    const show = (h: Element, animate: boolean) => {
      io.unobserve(h);
      (targetsOf.get(h) ?? []).forEach((t, i) => {
        t.classList.remove("splash-wait");
        if (!animate) return;
        t.style.animationDelay = `${i * 0.14}s`;
        t.classList.add("animate-splash-text");
      });
      targetsOf.delete(h);
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) show(e.target, true);
          // Safety net: scrolled past without ever being seen (fast fling, jump link) → just show it.
          else if (e.boundingClientRect.bottom < 0) show(e.target, false);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );
    // Second safety net for the same case, in case the observer missed the moment entirely.
    const onScroll = () => {
      targetsOf.forEach((_, h) => {
        if (h.getBoundingClientRect().bottom < 0) show(h, false);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const headings = document.querySelectorAll<HTMLElement>("main h2");
    headings.forEach((h) => {
      if (h.closest("[data-no-splash]") || h.querySelector("[data-anim]") || h.classList.contains("sr-only")) return;
      if (h.getBoundingClientRect().top < window.innerHeight) return; // already on screen: leave as is
      const blocks = Array.from(h.children).filter((c): c is HTMLElement => {
        const d = getComputedStyle(c).display;
        return c instanceof HTMLElement && (d === "block" || d === "flex");
      });
      const targets = blocks.length >= 2 ? blocks : [h];
      targets.forEach((t) => t.classList.add("splash-wait"));
      targetsOf.set(h, targets);
      io.observe(h);
    });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      targetsOf.forEach((ts) => ts.forEach((t) => t.classList.remove("splash-wait")));
    };
  }, [pathname]);

  return null;
}
