"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { createPageFromTemplate, deletePageCms, duplicatePageCms, setPageParent, setPageState, type SavedTemplate } from "@/server/actions/cms";
import { Icon } from "@/components/shared/Icon";
import type { Page, PageStatus } from "@/lib/cms/pageSections";
import { pagePath, parentOptions } from "@/lib/cms/systemPages";
import { PAGE_TEMPLATES } from "@/lib/cms/templates";

const fmt = (iso: string) => {
  const d = new Date(iso);
  if (d.getTime() <= 0) return "—";
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return `${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} today`;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};
const BADGE: Record<PageStatus, string> = {
  published: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  draft: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  unpublished: "bg-slate-500/20 text-slate-300 ring-slate-500/30",
  archived: "bg-red-500/10 text-red-300 ring-red-500/30",
};

/** Template picker shown by "New page". */
export function TemplatePicker({ allPages, saved, onClose, initialTemplate }: { allPages: Page[]; saved: SavedTemplate[]; onClose: () => void; initialTemplate?: string }) {
  const router = useRouter();
  const [tpl, setTpl] = useState(initialTemplate ?? "blank");
  const [title, setTitle] = useState("");
  const [parent, setParent] = useState<string>("auto");
  const [cat, setCat] = useState("All");
  const [err, setErr] = useState("");
  const [busy, start] = useTransition();
  const cats = ["All", ...Array.from(new Set(PAGE_TEMPLATES.map((t) => t.category))), ...(saved.some((t) => t.kind === "page") ? ["My templates"] : [])];
  const t = PAGE_TEMPLATES.find((x) => x.id === tpl);
  const create = () =>
    start(async () => {
      const res = await createPageFromTemplate(tpl, { title, parentId: parent === "auto" ? undefined : parent || null });
      if (res.ok) router.push(`/admin/pages/${res.id}`);
      else setErr(res.message);
    });
  const list = cat === "My templates" ? [] : PAGE_TEMPLATES.filter((x) => cat === "All" || x.category === cat);
  const mine = saved.filter((x) => x.kind === "page" && (cat === "All" || cat === "My templates"));
  return (
    <div role="dialog" aria-modal="true" aria-label="Create a page" className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 sm:p-8" onClick={onClose}>
      <div className="w-full max-w-5xl rounded-2xl border border-ad-border bg-ad-bg p-5 shadow-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-heading text-2xl font-bold text-white">Create a page</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ad-text hover:bg-ad-panel2">
            <Icon name="close" size={20} />
          </button>
        </div>
        <p className="mt-1 text-sm text-ad-muted">Pick a template — it fills the page with ready-made sections in the website&apos;s design. You can change everything afterwards.</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {cats.map((c) => (
            <button key={c} type="button" onClick={() => setCat(c)} className={`rounded-full px-3 py-1 text-xs font-semibold ${cat === c ? "bg-ad-bright text-white" : "bg-ad-panel text-ad-text ring-1 ring-ad-border hover:bg-ad-panel2"}`}>
              {c}
            </button>
          ))}
        </div>
        <ul className="mt-4 grid max-h-[46vh] gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((x) => (
            <li key={x.id}>
              <button type="button" onClick={() => setTpl(x.id)} aria-pressed={tpl === x.id} className={`flex h-full w-full flex-col rounded-xl border p-4 text-left transition ${tpl === x.id ? "border-ad-accent bg-ad-panel2" : "border-ad-border bg-ad-panel hover:border-ad-accent/40"}`}>
                <span className="flex items-center gap-2 font-semibold text-white">
                  <Icon name={x.icon} size={16} className="text-ad-accent" /> {x.name}
                </span>
                <span className="mt-1 text-xs text-ad-muted">{x.description}</span>
                <span className="mt-3 flex flex-wrap gap-1">
                  {x.sections().map((s, i) => (
                    <span key={i} className="rounded bg-ad-bg px-1.5 py-0.5 text-[10px] text-ad-muted ring-1 ring-ad-border">
                      {s.type}
                    </span>
                  ))}
                </span>
              </button>
            </li>
          ))}
          {mine.map((x) => (
            <li key={x.id}>
              <button type="button" onClick={() => setTpl(`custom:${x.id}`)} aria-pressed={tpl === `custom:${x.id}`} className={`flex h-full w-full flex-col rounded-xl border p-4 text-left ${tpl === `custom:${x.id}` ? "border-ad-accent bg-ad-panel2" : "border-ad-accent/30 bg-ad-panel hover:border-ad-accent/60"}`}>
                <span className="flex items-center gap-2 font-semibold text-white">
                  <Icon name="star" size={16} className="text-ad-accent" /> {x.name}
                </span>
                <span className="mt-1 text-xs text-ad-muted">{x.description || `Saved by ${x.createdBy}`}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-5 grid gap-3 border-t border-ad-border pt-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="block text-sm font-semibold text-ad-text">
            Page name
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t?.name ?? "New page"} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 text-sm font-normal text-ad-text focus:border-ad-accent focus:outline-none" />
          </label>
          <label className="block text-sm font-semibold text-ad-text">
            Parent page
            <select value={parent} onChange={(e) => setParent(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 text-sm font-normal text-ad-text focus:border-ad-accent focus:outline-none">
              <option value="auto">{t?.suggestedParent ? `Template suggestion (${t.suggestedParent.replace("sys:", "")})` : "None (top level)"}</option>
              <option value="">None (top level)</option>
              {parentOptions(null, allPages).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} — {p.path}
                </option>
              ))}
            </select>
          </label>
          <button type="button" disabled={busy} onClick={create} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-ad-quick px-5 text-sm font-bold text-ad-sidebar hover:brightness-105 disabled:opacity-50">
            <Icon name="plus" size={16} /> {busy ? "Creating…" : "Create page"}
          </button>
        </div>
        {err ? <p className="mt-3 text-sm text-red-400">{err}</p> : null}
      </div>
    </div>
  );
}

export function PagesList({ pages, saved }: { pages: Page[]; saved: SavedTemplate[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"all" | PageStatus>("all");
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<string | null>(null);
  const [moving, setMoving] = useState<Page | null>(null);
  const [picker, setPicker] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, start] = useTransition();

  const custom = pages.filter((p) => p.kind !== "system");
  const system = pages.filter((p) => p.kind === "system");
  const count = (s: PageStatus) => custom.filter((p) => p.status === s).length;

  // Tree order: parents first, children indented beneath (built-in parents included).
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (p: Page) => (tab === "all" ? p.status !== "archived" : p.status === tab) && (!q || p.title.toLowerCase().includes(q) || pagePath(p, pages).includes(q));
    const out: { page: Page; depth: number }[] = [];
    const walk = (parentKey: string | null, depth: number) => {
      custom
        .filter((p) => (p.parentId ?? null) === parentKey)
        .forEach((p) => {
          if (match(p) || q) out.push({ page: p, depth });
          walk(p.id, depth + 1);
        });
    };
    if (tab === "all" && !q) {
      system.forEach((s) => {
        out.push({ page: s, depth: 0 });
        walk(`sys:${s.systemKey}`, 1);
      });
    } else system.forEach((s) => walk(`sys:${s.systemKey}`, 1));
    walk(null, 0);
    // orphans (parent deleted)
    custom.filter((p) => p.parentId && !p.parentId.startsWith("sys:") && !custom.some((x) => x.id === p.parentId)).forEach((p) => out.push({ page: p, depth: 0 }));
    const seen = new Set<string>();
    return out.filter((r) => (seen.has(r.page.id) ? false : (seen.add(r.page.id), true))).filter((r) => r.page.kind === "system" || match(r.page));
  }, [pages, custom, system, tab, query]);

  const act = (fn: () => Promise<{ ok: boolean; message: string }>) =>
    start(async () => {
      const res = await fn();
      setMsg(res);
      setMenu(null);
      router.refresh();
    });

  const tabBtn = (id: typeof tab, label: string, n?: number) => (
    <button type="button" onClick={() => setTab(id)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === id ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>
      {label}
      {n !== undefined ? <span className="ml-1.5 rounded-full bg-ad-panel2 px-1.5 text-xs text-ad-muted">{n}</span> : null}
    </button>
  );

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Pages</h1>
          <p className="mt-2 max-w-2xl text-ad-muted">Built-in pages and your own pages. Every page is made of sections you can add, restyle, reorder and hide. Parent pages set the web address; menus are managed separately.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/templates" className="inline-flex h-10 items-center gap-2 rounded-xl border border-ad-border px-4 text-sm font-semibold text-ad-text hover:bg-ad-panel2">
            <Icon name="template" size={16} /> Template library
          </Link>
          <button type="button" onClick={() => setPicker(true)} className="inline-flex h-10 items-center gap-2 rounded-xl bg-ad-quick px-4 text-sm font-bold text-ad-sidebar hover:brightness-105">
            <Icon name="plus" size={16} /> New page
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-ad-border bg-ad-panel p-1">
          {tabBtn("all", "All")}
          {tabBtn("published", "Published", count("published"))}
          {tabBtn("draft", "Drafts", count("draft"))}
          {tabBtn("unpublished", "Unpublished", count("unpublished"))}
          {tabBtn("archived", "Archived", count("archived"))}
        </div>
        <label className="relative ml-auto">
          <span className="sr-only">Search pages</span>
          <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ad-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pages…" className="h-10 w-64 rounded-xl border border-ad-border bg-ad-panel pl-9 pr-3 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none" />
        </label>
      </div>
      {msg ? <p className={`mt-3 text-sm ${msg.ok ? "text-emerald-400" : "text-red-400"}`}>{msg.message}</p> : null}

      <div className="mt-4 overflow-x-auto rounded-2xl border border-ad-border bg-ad-panel">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-ad-border text-xs uppercase tracking-wide text-ad-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Page</th>
              <th className="px-3 py-3 font-semibold">Address</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 font-semibold">Updated</th>
              <th className="px-3 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-ad-border">
            {rows.map(({ page: p, depth }) => {
              const path = pagePath(p, pages);
              const isSys = p.kind === "system";
              return (
                <tr key={p.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2" style={{ paddingLeft: depth * 22 }}>
                      {depth ? <span className="text-ad-muted">└</span> : null}
                      <Icon name={isSys ? "layers" : "design"} size={16} className={isSys ? "text-ad-accent" : "text-ad-muted"} />
                      <Link href={`/admin/pages/${p.id}`} className="font-semibold text-white hover:text-ad-accent">
                        {p.title}
                      </Link>
                      {isSys ? <span className="rounded bg-ad-panel2 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-ad-muted">Built-in</span> : null}
                      {p.hasDraftChanges && p.status === "published" ? <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">Draft changes</span> : null}
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono text-xs text-ad-muted">{path}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ring-1 ${BADGE[p.status]}`}>{p.status}</span>
                  </td>
                  <td className="px-3 py-3 text-ad-muted">{fmt(p.updatedAt)}</td>
                  <td className="relative px-3 py-3 text-right">
                    <button type="button" aria-label={`Actions for ${p.title}`} onClick={() => setMenu(menu === p.id ? null : p.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ad-text hover:bg-ad-panel2">
                      ⋯
                    </button>
                    {menu === p.id ? (
                      <div className="absolute right-3 top-11 z-20 w-56 rounded-xl border border-ad-border bg-ad-sidebar p-1 text-left shadow-2xl">
                        <Link href={`/admin/pages/${p.id}`} className="block rounded-lg px-3 py-2 text-ad-text hover:bg-ad-panel2">Edit</Link>
                        <a href={`/api/preview?path=${encodeURIComponent(path)}`} target="_blank" rel="noreferrer" className="block rounded-lg px-3 py-2 text-ad-text hover:bg-ad-panel2">Preview draft</a>
                        {p.status === "published" ? (
                          <a href={path} target="_blank" rel="noreferrer" className="block rounded-lg px-3 py-2 text-ad-text hover:bg-ad-panel2">View live</a>
                        ) : null}
                        <button type="button" disabled={busy} onClick={() => act(async () => { const r = await duplicatePageCms(p.id); if (r.ok) router.push(`/admin/pages/${r.id}`); return r; })} className="block w-full rounded-lg px-3 py-2 text-left text-ad-text hover:bg-ad-panel2">Duplicate</button>
                        {!isSys ? (
                          <>
                            <button type="button" onClick={() => (setMoving(p), setMenu(null))} className="block w-full rounded-lg px-3 py-2 text-left text-ad-text hover:bg-ad-panel2">Change parent…</button>
                            {p.status !== "published" ? <button type="button" disabled={busy} onClick={() => act(() => setPageState(p.id, "published"))} className="block w-full rounded-lg px-3 py-2 text-left text-emerald-300 hover:bg-ad-panel2">Publish</button> : <button type="button" disabled={busy} onClick={() => confirm("Unpublish this page?") && act(() => setPageState(p.id, "unpublished"))} className="block w-full rounded-lg px-3 py-2 text-left text-ad-text hover:bg-ad-panel2">Unpublish</button>}
                            {p.status !== "archived" ? <button type="button" disabled={busy} onClick={() => confirm("Archive this page? It will be taken off the website.") && act(() => setPageState(p.id, "archived"))} className="block w-full rounded-lg px-3 py-2 text-left text-ad-text hover:bg-ad-panel2">Archive</button> : <button type="button" disabled={busy} onClick={() => act(() => setPageState(p.id, "draft"))} className="block w-full rounded-lg px-3 py-2 text-left text-ad-text hover:bg-ad-panel2">Restore as draft</button>}
                            <button type="button" disabled={busy} onClick={() => confirm(`Delete “${p.title}” permanently? (It stays in version history.)`) && act(() => deletePageCms(p.id))} className="block w-full rounded-lg px-3 py-2 text-left text-red-300 hover:bg-red-500/10">Delete…</button>
                          </>
                        ) : null}
                      </div>
                    ) : null}
                  </td>
                </tr>
              );
            })}
            {!rows.length ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-ad-muted">No pages here.</td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {picker ? <TemplatePicker allPages={pages} saved={saved} onClose={() => setPicker(false)} /> : null}
      {moving ? (
        <div role="dialog" aria-modal="true" aria-label="Change parent" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setMoving(null)}>
          <form
            className="w-full max-w-md rounded-2xl border border-ad-border bg-ad-bg p-5"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              const v = String(new FormData(e.currentTarget).get("parent") ?? "");
              const id = moving.id;
              setMoving(null);
              act(() => setPageParent(id, v || null));
            }}
          >
            <h2 className="font-heading text-xl font-bold text-white">Change parent of “{moving.title}”</h2>
            <p className="mt-1 text-sm text-ad-muted">This changes the page&apos;s web address and breadcrumbs. It does not add it to any menu.</p>
            <select name="parent" defaultValue={moving.parentId ?? ""} className="mt-4 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 text-sm text-ad-text">
              <option value="">None (top level)</option>
              {parentOptions(moving, pages).map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label} — {o.path}
                </option>
              ))}
            </select>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setMoving(null)} className="h-10 rounded-xl px-4 text-sm text-ad-text hover:bg-ad-panel2">Cancel</button>
              <button type="submit" className="h-10 rounded-xl bg-ad-bright px-4 text-sm font-semibold text-white">Move</button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
