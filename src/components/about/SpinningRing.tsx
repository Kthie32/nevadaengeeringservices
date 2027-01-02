"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Spins its children clockwise (`turns` full turns over `spinMs`, easing in and slowing to a stop),
 * then rests for a random time between `restMs[0]` and `restMs[1]` and repeats.
 * Children marked `data-counter` turn the opposite way so labels and icons stay upright.
 * While spinning the wrapper carries `data-spinning="true"` (style children with
 * `group-data-[spinning=true]/…:` variants, e.g. to fade labels out mid-spin).
 * Pauses while hovered (so links are easy to click) and stays still for reduced-motion users.
 */
export function SpinningRing({
  children,
  className = "",
  spinMs = 12_000,
  turns = 1,
  restMs = [5_000, 8_000],
  startDelayMs = 1_200,
  easing = "cubic-bezier(.45,.05,.25,1)",
}: {
  children: ReactNode;
  className?: string;
  spinMs?: number;
  turns?: number;
  restMs?: [number, number];
  startDelayMs?: number;
  easing?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [restMin, restMax] = restMs;

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timer: number | undefined;
    let anims: Animation[] = [];
    let hovered = false;
    let stopped = false;
    const deg = 360 * turns;

    const spin = () => {
      if (stopped) return;
      const opts: KeyframeAnimationOptions = { duration: spinMs, easing };
      el.dataset.spinning = "true";
      anims = [
        el.animate([{ transform: "rotate(0deg)" }, { transform: `rotate(${deg}deg)` }], opts),
        ...Array.from(el.querySelectorAll<HTMLElement>("[data-counter]")).map((c) =>
          c.animate([{ transform: "rotate(0deg)" }, { transform: `rotate(${-deg}deg)` }], opts),
        ),
      ];
      if (hovered) anims.forEach((a) => a.pause());
      anims[0].onfinish = () => {
        el.dataset.spinning = "false";
        timer = window.setTimeout(spin, restMin + Math.random() * (restMax - restMin));
      };
    };

    const onEnter = () => {
      hovered = true;
      anims.forEach((a) => a.playState === "running" && a.pause());
    };
    const onLeave = () => {
      hovered = false;
      anims.forEach((a) => a.playState === "paused" && a.play());
    };

    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    timer = window.setTimeout(spin, startDelayMs);

    return () => {
      stopped = true;
      window.clearTimeout(timer);
      anims.forEach((a) => a.cancel());
      el.dataset.spinning = "false";
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [spinMs, turns, restMin, restMax, startDelayMs, easing]);

  return (
    <div ref={ref} data-spinning="false" className={className}>
      {children}
    </div>
  );
}
