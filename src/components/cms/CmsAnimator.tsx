"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Plays the admin-chosen section animations when a section scrolls into view.
 * Progressive enhancement: without JS (or with reduced motion) everything is simply visible.
 */
export function CmsAnimator() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname?.startsWith("/admin")) return; // the page editor plays previews itself
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-anim-type]:not(.cms-in)"));
    if (!els.length) return;
    els.forEach((el) => {
      if (el.hasAttribute("data-anim-stagger")) el.querySelectorAll<HTMLElement>(".cms-card").forEach((c, i) => (c.style.transitionDelay = `${Math.min(i, 12) * 90}ms`));
    });
    document.documentElement.classList.add("cms-anim-ready");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting || e.boundingClientRect.bottom < 0) {
            e.target.classList.add("cms-in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
