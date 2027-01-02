"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts from 1 up to `value`, holds for `hold` ms, then repeats — continuously while on screen.
 * The server HTML shows the final value, so it is correct without JavaScript; screen readers
 * always get the final value, and reduced-motion users see it without animation.
 */
export function CountUp({ value, duration = 1600, hold = 2500, className = "" }: { value: number; duration?: number; hold?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || value <= 1 || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let timer: number | undefined;
    let running = false;
    setShown(1);

    // Count 1 → value, hold the final value, then start again — for as long as it is on screen.
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        if (!running) return;
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3); // ease-out
        setShown(Math.max(1, Math.round(1 + (value - 1) * eased)));
        if (t < 1) raf = requestAnimationFrame(tick);
        else timer = window.setTimeout(run, hold);
      };
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (visible && !running) {
          running = true;
          run();
        } else if (!visible && running) {
          stop(); // pause off-screen; restarts from 1 when it comes back
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      stop();
    };
  }, [value, duration, hold]);

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true" className="tabular-nums">
        {shown}
      </span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
