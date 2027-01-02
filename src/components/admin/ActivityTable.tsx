"use client";

import { useMemo, useState } from "react";

type Entry = { id: string; what: string; who: string; type: string; at: string };

function when(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const mins = Math.floor((now.getTime() - d.getTime()) / 60000);
  if (d.toDateString() === now.toDateString()) return `${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} today`;
  const days = Math.floor(mins / 1440);
  if (days <= 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function ActivityTable({ entries }: { entries: Entry[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const types = useMemo(() => ["all", ...Array.from(new Set(entries.map((e) => e.type)))], [entries]);
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => (type === "all" || e.type === type) && (!q || `${e.what} ${e.who}`.toLowerCase().includes(q)));
  }, [entries, query, type]);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-heading text-3xl font-bold text-white">Activity log</h1>
      <p className="mt-2 max-w-2xl text-ad-muted">Who changed what, and when. Kept for accountability.</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-56"><span className="sr-only">Search activity</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search activity…" className="h-10 w-full rounded-lg border border-ad-border bg-ad-panel px-4 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none" />
        </label>
        <label><span className="sr-only">Filter by type</span>
          <select value={type} onChange={(e) => setType(e.target.value)} className="h-10 rounded-lg border border-ad-border bg-ad-panel px-3 text-sm text-ad-text focus:border-ad-accent focus:outline-none">
            {types.map((t) => <option key={t} value={t}>{t === "all" ? "All types" : t}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-ad-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-ad-panel text-xs uppercase tracking-wide text-ad-muted">
            <tr><th className="px-4 py-3">What happened</th><th className="px-4 py-3">Who</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">When</th></tr>
          </thead>
          <tbody className="divide-y divide-ad-border bg-ad-panel/50">
            {rows.map((e) => (
              <tr key={e.id} className="hover:bg-ad-panel2/40">
                <td className="px-4 py-3 font-semibold text-white">{e.what}</td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-2 text-ad-text">
                    {e.who === "System" ? <span className="text-ad-muted">System</span> : <><span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-ad-panel2 text-[10px] font-bold text-ad-accent ring-1 ring-ad-border">{e.who.slice(0, 2).toUpperCase()}</span>{e.who}</>}
                  </span>
                </td>
                <td className="px-4 py-3"><span className="rounded-full bg-ad-panel2 px-2.5 py-1 text-xs font-semibold text-ad-muted ring-1 ring-ad-border">{e.type}</span></td>
                <td className="px-4 py-3 text-ad-muted">{when(e.at)}</td>
              </tr>
            ))}
            {!rows.length ? <tr><td colSpan={4} className="px-4 py-10 text-center text-ad-muted">{entries.length ? "Nothing matches." : "No activity recorded yet."}</td></tr> : null}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-ad-muted">Activity is recorded for sign-ins and changes to content, pages, forms, users and roles.</p>
    </div>
  );
}
