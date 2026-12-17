"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { savePage } from "@/app/admin/actions";
import { SchemaFields } from "@/components/admin/ContentEditor";
import { Icon } from "@/components/Icon";
import { SectionView } from "@/components/pages/SectionView";
import { getSectionType, newId, sectionCatalog, type Page, type Section, type SectionData } from "@/lib/admin/pageSections";

const DEVICES = {
  desktop: { label: "Desktop", w: "100%" },
  tablet: { label: "Tablet", w: "820px" },
  phone: { label: "Phone", w: "390px" },
} as const;
type Device = keyof typeof DEVICES;

export function PageEditor({ page, iconNames, links }: { page: Page; iconNames: string[]; links: { href: string; label: string }[] }) {
  const router = useRouter();
  const [title, setTitle] = useState(page.title);
  const [slug, setSlug] = useState(page.slug);
  const [seo, setSeo] = useState(page.seo);
  const [status, setStatus] = useState(page.status);
  const [sections, setSections] = useState<Section[]>(page.sections);
  const [selected, setSelected] = useState<string | null>(page.sections[0]?.id ?? null);
  const [device, setDevice] = useState<Device>("desktop");
  const [left, setLeft] = useState<"add" | "page">("add");
  const [query, setQuery] = useState("");
  const [status2, setStatus2] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, startSave] = useTransition();
  const dragFrom = useRef<number | null>(null);

  const snapshot = (st = status) => JSON.stringify({ title, slug, seo, status: st, sections });
  const [saved, setSaved] = useState(() => snapshot());
  const dirty = snapshot() !== saved;

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const sel = sections.find((s) => s.id === selected) ?? null;
  const setData = (id: string, data: SectionData) => setSections((ss) => ss.map((s) => (s.id === id ? { ...s, data } : s)));
  const move = (from: number, to: number) => {
    if (to < 0 || to >= sections.length) return;
    setSections((ss) => {
      const c = ss.slice();
      const [m] = c.splice(from, 1);
      c.splice(to, 0, m);
      return c;
    });
  };
  const add = (type: string) => {
    const t = getSectionType(type);
    if (!t) return;
    const s: Section = { id: newId(), type, data: t.blank() };
    setSections((ss) => [...ss, s]);
    setSelected(s.id);
    setLeft("add");
  };
  const remove = (id: string) => {
    setSections((ss) => ss.filter((s) => s.id !== id));
    if (selected === id) setSelected(null);
  };
  const duplicate = (id: string) => {
    const i = sections.findIndex((s) => s.id === id);
    if (i < 0) return;
    const copy: Section = { ...structuredClone(sections[i]), id: newId() };
    setSections((ss) => [...ss.slice(0, i + 1), copy, ...ss.slice(i + 1)]);
    setSelected(copy.id);
  };

  const persist = (nextStatus = status) =>
    startSave(async () => {
      const res = await savePage(page.id, JSON.stringify({ title, slug, seo, status: nextStatus, sections }));
      setStatus2(res);
      if (res.ok) {
        if (res.slug) setSlug(res.slug);
        setStatus(nextStatus);
        setSaved(snapshot(nextStatus));
        router.refresh();
      }
    });

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sectionCatalog.filter((s) => !q || s.label.toLowerCase().includes(q) || s.blurb.toLowerCase().includes(q));
    return Array.from(new Set(list.map((s) => s.group))).map((g) => ({ group: g, items: list.filter((s) => s.group === g) }));
  }, [query]);

  return (
    <div className="-mx-4 -my-6 flex min-h-[calc(100vh-44px)] flex-col sm:-mx-6 lg:-mx-10 lg:-my-8">
      {/* Top bar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-ad-border bg-ad-sidebar px-4 py-2.5">
        <Link href="/admin/pages" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2 hover:text-white" aria-label="Back to pages">
          <Icon name="arrowRight" size={18} className="rotate-180" />
        </Link>
        <div className="min-w-0">
          <p className="truncate font-heading font-bold text-white">{title || "Untitled page"}</p>
          <p className="font-mono text-xs text-ad-muted">/{slug}</p>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${status === "published" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>
          {status === "published" ? "Published" : "Draft"}
          {dirty ? " · unsaved" : ""}
        </span>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden items-center gap-1 rounded-lg border border-ad-border bg-ad-panel p-1 sm:flex">
            {(Object.keys(DEVICES) as Device[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDevice(d)}
                title={DEVICES[d].label}
                className={`rounded px-2 py-1 text-xs font-semibold ${device === d ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}
              >
                {DEVICES[d].label}
              </button>
            ))}
          </div>
          {status === "published" ? (
            <button type="button" disabled={saving} onClick={() => persist("draft")} className="h-9 rounded-lg border border-ad-border px-4 text-sm font-semibold text-ad-text hover:bg-ad-panel2 disabled:opacity-50">
              Unpublish
            </button>
          ) : null}
          <button type="button" disabled={saving || (!dirty && status !== "published")} onClick={() => persist(status)} className="h-9 rounded-lg border border-ad-border bg-ad-panel px-4 text-sm font-semibold text-ad-text hover:bg-ad-panel2 disabled:opacity-50">
            {saving ? "Saving…" : "Save draft"}
          </button>
          <button type="button" disabled={saving} onClick={() => persist("published")} className="inline-flex h-9 items-center gap-2 rounded-lg bg-ad-quick px-4 text-sm font-bold text-ad-sidebar hover:brightness-105 disabled:opacity-50">
            <Icon name="check" size={16} /> Publish
          </button>
        </div>
        {status2 ? <p className={`w-full text-xs ${status2.ok ? "text-emerald-400" : "text-red-400"}`}>{status2.message}</p> : null}
      </div>

      {/* Three panes */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[220px_1fr_320px]">
        {/* Left: palette */}
        <aside className="border-b border-ad-border bg-ad-sidebar lg:border-b-0 lg:border-r">
          <div className="flex gap-1 p-2">
            <button type="button" onClick={() => setLeft("add")} className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${left === "add" ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>
              Add
            </button>
            <button type="button" onClick={() => { setLeft("page"); setSelected(null); }} className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${left === "page" ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>
              Page
            </button>
          </div>
          {left === "add" ? (
            <div className="max-h-[70vh] overflow-y-auto px-3 pb-4">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search sections…" className="mb-3 h-9 w-full rounded-lg border border-ad-border bg-ad-panel px-3 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none" />
              {groups.map((g) => (
                <div key={g.group} className="mb-4">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ad-muted">{g.group}</p>
                  <ul className="grid grid-cols-2 gap-2">
                    {g.items.map((it) => (
                      <li key={it.type}>
                        <button type="button" onClick={() => add(it.type)} title={it.blurb} className="flex h-full w-full flex-col items-center gap-2 rounded-xl border border-ad-border bg-ad-panel p-3 text-center hover:border-ad-accent/40 hover:bg-ad-panel2">
                          <Icon name={it.icon} size={20} className="text-ad-accent" />
                          <span className="text-xs font-semibold leading-tight text-ad-text">{it.label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="px-4 pb-4 text-xs text-ad-muted">Page settings (name, web address and SEO) are on the right.</p>
          )}
        </aside>

        {/* Middle: live preview */}
        <div className="min-w-0 overflow-y-auto bg-[#0D1424] p-4 lg:p-6">
          <div className="mx-auto overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black/40 transition-[max-width]" style={{ maxWidth: DEVICES[device].w }}>
            {sections.length ? (
              sections.map((s, i) => {
                const active = selected === s.id;
                return (
                  <div
                    key={s.id}
                    draggable
                    onDragStart={() => (dragFrom.current = i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragFrom.current !== null) move(dragFrom.current, i);
                      dragFrom.current = null;
                    }}
                    className={`relative ${active ? "outline outline-2 outline-ad-bright" : "hover:outline hover:outline-1 hover:outline-ad-bright/50"}`}
                  >
                    <SectionView section={s} />
                    {/* click-catcher so inner links don't fire while editing */}
                    <button type="button" aria-label={`Select ${s.type}`} onClick={() => { setSelected(s.id); setLeft("add"); }} className="absolute inset-0 z-10 cursor-pointer" />
                    {active ? (
                      <div className="absolute right-2 top-2 z-20 flex items-center gap-1 rounded-lg bg-ad-sidebar/95 p-1 text-white shadow-lg ring-1 ring-ad-border">
                        <span className="cursor-grab px-1 text-ad-muted" title="Drag to reorder">⠿</span>
                        <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded px-1.5 hover:bg-ad-panel2 disabled:opacity-30" title="Move up">↑</button>
                        <button type="button" onClick={() => move(i, i + 1)} disabled={i === sections.length - 1} className="rounded px-1.5 hover:bg-ad-panel2 disabled:opacity-30" title="Move down">↓</button>
                        <button type="button" onClick={() => duplicate(s.id)} className="rounded px-1.5 hover:bg-ad-panel2" title="Duplicate">⧉</button>
                        <button type="button" onClick={() => { if (window.confirm("Remove this section?")) remove(s.id); }} className="rounded px-1.5 text-red-300 hover:bg-red-500/15" title="Delete">
                          <Icon name="close" size={14} />
                        </button>
                      </div>
                    ) : null}
                  </div>
                );
              })
            ) : (
              <div className="p-16 text-center text-ink-muted">This page is empty. Add a section from the left.</div>
            )}
          </div>
        </div>

        {/* Right: inspector */}
        <aside className="border-t border-ad-border bg-ad-sidebar lg:border-l lg:border-t-0">
          <div className="max-h-[75vh] overflow-y-auto p-4">
            {left === "page" || !sel ? (
              <>
                <h2 className="font-heading text-lg font-bold text-white">Page settings</h2>
                <p className="mt-1 text-xs text-ad-muted">The name, web address and search-engine text.</p>
                <div className="mt-4 space-y-4">
                  <label className="block text-sm font-semibold text-ad-text">
                    Page name
                    <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 text-[15px] font-normal text-ad-text focus:border-ad-accent focus:outline-none" />
                  </label>
                  <label className="block text-sm font-semibold text-ad-text">
                    Web address (slug)
                    <div className="mt-1 flex items-center rounded-xl border border-ad-border bg-ad-panel px-3">
                      <span className="text-ad-muted">/</span>
                      <input value={slug} onChange={(e) => setSlug(e.target.value)} className="h-10 w-full bg-transparent px-1 text-[15px] font-normal text-ad-text focus:outline-none" />
                    </div>
                  </label>
                  <label className="block text-sm font-semibold text-ad-text">
                    SEO title
                    <input value={seo.title} onChange={(e) => setSeo({ ...seo, title: e.target.value })} placeholder={title} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 text-[15px] font-normal text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none" />
                  </label>
                  <label className="block text-sm font-semibold text-ad-text">
                    SEO description
                    <textarea value={seo.description} onChange={(e) => setSeo({ ...seo, description: e.target.value })} rows={3} className="mt-1 w-full rounded-xl border border-ad-border bg-ad-panel px-3 py-2 text-[15px] font-normal text-ad-text focus:border-ad-accent focus:outline-none" />
                  </label>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-lg font-bold text-white">{getSectionType(sel.type)?.label ?? sel.type}</h2>
                  <button type="button" onClick={() => { if (window.confirm("Remove this section?")) remove(sel.id); }} className="text-xs font-semibold text-red-300 hover:underline">
                    Remove
                  </button>
                </div>
                <p className="mt-1 text-xs text-ad-muted">{getSectionType(sel.type)?.blurb}</p>
                <div className="mt-4">
                  <SchemaFields value={sel.data} onChange={(v) => setData(sel.id, v)} iconNames={iconNames} links={links} />
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
