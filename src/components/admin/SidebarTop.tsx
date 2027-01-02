"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/shared/Icon";

type Item = { label: string; href: string; group?: string };

/**
 * Top of the admin sidebar: a "Quick create" button (opens a menu of things to add) and a search
 * button (opens a command palette over every dashboard destination). Matches the reference dashboard.
 */
export function SidebarTop({ createItems, searchItems }: { createItems: Item[]; searchItems: Item[] }) {
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  // Open search with Cmd/Ctrl+K; close either with Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch(true);
      }
      if (e.key === "Escape") {
        setMenu(false);
        setSearch(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (search) setTimeout(() => searchInput.current?.focus(), 20);
    else setQuery("");
  }, [search]);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menu]);

  const q = query.trim().toLowerCase();
  const results = q ? searchItems.filter((i) => i.label.toLowerCase().includes(q) || i.group?.toLowerCase().includes(q)) : searchItems;

  const go = (href: string) => {
    setSearch(false);
    router.push(href);
  };

  return (
    <div className="flex items-center gap-2 px-3 py-4">
      <div ref={menuRef} className="relative min-w-0 flex-1">
        <button
          type="button"
          aria-expanded={menu}
          onClick={() => setMenu((v) => !v)}
          className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-ad-quick px-3 font-heading text-sm font-bold text-ad-sidebar transition-colors hover:brightness-105"
        >
          <Icon name="plus" size={18} /> Quick create
        </button>
        {menu ? (
          <div className="absolute left-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-xl border border-ad-border bg-ad-panel py-1 shadow-xl">
            <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-ad-muted">Create new</p>
            {createItems.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                onClick={() => setMenu(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-ad-text hover:bg-ad-panel2"
              >
                <Icon name="plus" size={15} className="text-ad-accent" /> {c.label}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
      <button
        type="button"
        aria-label="Search the dashboard"
        onClick={() => setSearch(true)}
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-ad-border bg-ad-panel text-ad-text hover:bg-ad-panel2"
      >
        {/* magnifier */}
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="m20 20-3.2-3.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      {search ? (
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 p-4 pt-24" onClick={() => setSearch(false)}>
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-ad-border bg-ad-panel shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-ad-border px-4">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-ad-muted">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
                <path d="m20 20-3.2-3.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                ref={searchInput}
                type="text"
                value={query}
                placeholder="Search for a section…"
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results[0]) go(results[0].href);
                }}
                className="h-14 w-full bg-transparent text-[15px] text-ad-text placeholder:text-ad-muted focus:outline-none"
              />
            </div>
            <ul className="max-h-80 overflow-y-auto py-2">
              {results.map((r) => (
                <li key={r.href}>
                  <button type="button" onClick={() => go(r.href)} className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-ad-text hover:bg-ad-panel2">
                    <span>{r.label}</span>
                    {r.group ? <span className="text-xs text-ad-muted">{r.group}</span> : null}
                  </button>
                </li>
              ))}
              {!results.length ? <li className="px-4 py-3 text-sm text-ad-muted">Nothing matches “{query}”.</li> : null}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
