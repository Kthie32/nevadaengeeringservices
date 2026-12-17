"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

/**
 * Generic filter-by-chip browser used by /products (category) and /projects (service).
 * Items are pre-rendered on the server and passed in as `cards` keyed by group, so the
 * static HTML (Suspense fallback) contains every item for search engines and no-JS users.
 */
export function FilterBrowser({
  param,
  groups,
  cards,
  allLabel = "All",
  gridClassName,
  ariaLabel,
}: {
  param: string;
  groups: { slug: string; name: string }[];
  cards: { key: string; group: string; node: ReactNode }[];
  allLabel?: string;
  gridClassName: string;
  ariaLabel: string;
}) {
  const searchParams = useSearchParams();
  const initial = searchParams.get(param);
  const [active, setActive] = useState<string>(initial && groups.some((g) => g.slug === initial) ? initial : "all");

  // Follow in-page links that change ?param= (e.g. "Key Areas" tiles on /projects).
  useEffect(() => {
    if (initial && groups.some((g) => g.slug === initial)) setActive(initial);
  }, [initial, groups]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (active === "all") url.searchParams.delete(param);
    else url.searchParams.set(param, active);
    window.history.replaceState(null, "", url.toString());
  }, [active, param]);

  const visible = active === "all" ? cards : cards.filter((c) => c.group === active);
  const activeName = active === "all" ? allLabel : groups.find((g) => g.slug === active)?.name;

  return (
    <div>
      <div role="group" aria-label={ariaLabel} className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ slug: "all", name: allLabel }, ...groups].map((g) => {
          const selected = g.slug === active;
          return (
            <button
              key={g.slug}
              type="button"
              aria-pressed={selected}
              onClick={() => setActive(g.slug)}
              className={`h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors ${
                selected ? "border-navy bg-navy text-white" : "border-line bg-white text-navy hover:border-navy"
              }`}
            >
              {g.name}
            </button>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {visible.length} {visible.length === 1 ? "item" : "items"}: {activeName}
      </p>
      <ul className={gridClassName}>
        {visible.map((c) => (
          <li key={c.key} className="flex">
            {c.node}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Static fallback (all items) rendered before hydration. */
export function FilterBrowserFallback({ cards, gridClassName }: { cards: { key: string; node: ReactNode }[]; gridClassName: string }) {
  return (
    <ul className={gridClassName}>
      {cards.map((c) => (
        <li key={c.key} className="flex">
          {c.node}
        </li>
      ))}
    </ul>
  );
}
