"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Scroll-reveal wrapper. Children marked with `data-anim` (and an `animate-*` class) hold their
 * first frame until the block scrolls into view, then play once.
 *
 * Progressive enhancement: the server HTML has no waiting class, so content is fully visible
 * without JavaScript. On mount, blocks that are still off-screen are paused until they enter.
 */
export function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return; // already visible: let it play now
    el.classList.add("reveal-wait");
    const play = () => {
      el.classList.remove("reveal-wait");
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
    const io = new IntersectionObserver(
      (entries) => {
        // Play when seen — or, if it was scrolled past without being seen (fast fling), play anyway.
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.bottom < 0)) play();
      },
      { threshold: 0.15 },
    );
    // Backstop: a tall section skipped in one jump never crosses the threshold, so also play once its
    // top has come up into the screen.
    const onScroll = () => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.85) play();
    };
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
