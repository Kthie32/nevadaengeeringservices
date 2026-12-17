"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { createPage, deletePage, duplicatePage, setPageStatus } from "@/app/admin/actions";
import { Icon } from "@/components/Icon";
import type { Page } from "@/lib/admin/pageSections";

const fmt = (iso: string) => {
  const d = new Date(iso);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return `${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} today`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export function PagesList({ pages }: { pages: Page[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"all" | "published" | "draft">("all");
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const counts = { published: pages.filter((p) => p.status === "published").length, draft: pages.filter((p) => p.status === "draft").length };
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pages.filter((p) => (tab === "all" || p.status === tab) && (!q || p.title.toLowerCase().includes(q) || p.slug.includes(q)));
  }, [pages, tab, query]);

  const act = (fn: () => Promise<unknown>) =>
    start(async () => {
      await fn();
      setMenu(null);
      router.refresh();
    });

  const newPage = () =>
    start(async () => {
      const res = await createPage();
      if (res.ok && res.id) router.push(`/admin/pages/${res.id}`);
    });

  const tabBtn = (id: typeof tab, label: string, n?: number) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === id ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}
    >
      {label}
      {n !== undefined ? <span className="ml-1.5 rounded-full bg-ad-panel2 px-1.5 text-xs text-ad-muted">{n}</span> : null}
    </button>
  );

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-heading text-3xl font-bold text-white">Pages</h1>
      <p className="mt-2 max-w-2xl text-ad-muted">Every page is built from sections you can add, edit and rearrange. Product and project pages are made automatically.</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 rounded-xl border border-ad-border bg-ad-panel p-1">
          {tabBtn("all", "All")}
          {tabBtn("published", "Published", counts.published)}
          {tabBtn("draft", "Drafts", counts.draft)}
        </div>
        <label className="relative min-w-0 flex-1 basis-56">
          <span className="sr-only">Search pages</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            className="h-10 w-full rounded-lg border border-ad-border bg-ad-panel px-4 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none"
          />
        </label>
        <button
          type="button"
          disabled={busy}
          onClick={newPage}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-ad-quick px-4 text-sm font-bold text-ad-sidebar hover:brightness-105 disabled:opacity-60"
        >
          <Icon name="plus" size={16} /> New page
        </button>
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-ad-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-ad-panel text-xs uppercase tracking-wide text-ad-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Page</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Sections</th>
              <th className="hidden px-4 py-3 font-semibold sm:table-cell">Updated</th>
              <th className="px-2 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-ad-border bg-ad-panel/50">
            {rows.map((p) => (
              <tr key={p.id} className="group hover:bg-ad-panel2/50">
                <td className="px-4 py-3">
                  <button type="button" onClick={() => router.push(`/admin/pages/${p.id}`)} className="flex items-center gap-3 text-left">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-ad-panel2 text-ad-muted ring-1 ring-ad-border">
                      <Icon name="design" size={16} />
                    </span>
                    <span>
                      <span className="block font-semibold text-white group-hover:text-ad-accent">{p.title}</span>
                      <span className="block font-mono text-xs text-ad-muted">/{p.slug}</span>
                    </span>
                  </button>
                </td>
                <td className="px-4 py-3">
                  {p.status === "published" ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Published
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" /> Draft
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right text-ad-muted">{p.sections.length}</td>
                <td className="hidden px-4 py-3 text-ad-muted sm:table-cell">{fmt(p.updatedAt)}</td>
                <td className="relative px-2 py-3 text-right">
                  <button
                    type="button"
                    aria-label="Actions"
                    onClick={() => setMenu(menu === p.id ? null : p.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2 hover:text-white"
                  >
                    ⋯
                  </button>
                  {menu === p.id ? (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
                      <div className="absolute right-2 top-11 z-20 w-44 overflow-hidden rounded-xl border border-ad-border bg-ad-panel py-1 text-left shadow-xl">
                        <button type="button" onClick={() => router.push(`/admin/pages/${p.id}`)} className="block w-full px-3 py-2 text-sm text-ad-text hover:bg-ad-panel2">Edit</button>
                        {p.status === "published" ? (
                          <a href={`/${p.slug}`} target="_blank" rel="noreferrer" className="block px-3 py-2 text-sm text-ad-text hover:bg-ad-panel2">View ↗</a>
                        ) : null}
                        <button type="button" onClick={() => act(() => setPageStatus(p.id, p.status === "published" ? "draft" : "published"))} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">
                          {p.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                        <button type="button" onClick={() => act(() => duplicatePage(p.id))} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">Duplicate</button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete "${p.title}" permanently?`)) act(() => deletePage(p.id));
                          }}
                          className="block w-full px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
            {!rows.length ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ad-muted">
                  {pages.length ? "No pages match." : "No pages yet. Click “New page” to build one."}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
