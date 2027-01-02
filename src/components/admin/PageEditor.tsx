"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { pageHistory, restorePageVersion, saveAsTemplate, savePageDraft, setPageState, type PageDraft, type PageVersion, type SavedTemplate } from "@/server/actions/cms";
import { ImageField, SchemaFields } from "@/components/admin/ContentEditor";
import { DesignPanel } from "@/components/admin/DesignPanel";
import { useHistory } from "@/components/admin/useHistory";
import { Icon } from "@/components/shared/Icon";
import { SectionView } from "@/components/pages/SectionView";
import { getSectionType, isSystemType, newId, sectionCatalog, type Page, type Section, type SectionData } from "@/lib/cms/pageSections";
import type { SectionDesign } from "@/lib/cms/design";
import { getSystemPage, pagePath, parentOptions, systemBlockKey } from "@/lib/cms/systemPages";
import { SECTION_TEMPLATES } from "@/lib/cms/templates";

const DEVICES = { desktop: { label: "Desktop", w: "100%", icon: "design" }, tablet: { label: "Tablet", w: "820px", icon: "layers" }, phone: { label: "Phone", w: "390px", icon: "phone" } } as const;
type Device = keyof typeof DEVICES;
type Pick = { value: string; label: string };
export type EditorLookups = { forms: Pick[]; albums: Pick[]; categories: Pick[]; services: Pick[]; faqCategories: string[] };

const INPUT = "mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 text-[15px] font-normal text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none";
const STATUS_BADGE: Record<string, string> = {
  published: "bg-emerald-500/15 text-emerald-300",
  draft: "bg-amber-500/15 text-amber-300",
  unpublished: "bg-slate-500/20 text-slate-300",
  archived: "bg-red-500/15 text-red-300",
};

/** Content-tab helpers: proper pickers for keys that refer to other content. */
function SectionExtras({ s, set, lk }: { s: Section; set: (d: SectionData) => void; lk: EditorLookups }) {
  const d = s.data;
  const sel = (key: string, label: string, opts: Pick[], empty = "") => (
    <label className="block text-sm font-semibold text-ad-text">
      {label}
      <select value={String(d[key] ?? "")} onChange={(e) => set({ ...d, [key]: e.target.value })} className={INPUT}>
        {empty ? <option value="">{empty}</option> : null}
        {opts.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
  if (s.type === "form") return sel("formKey", "Which form", lk.forms);
  if (s.type === "gallery") return sel("album", "Album (used when no own images are added)", lk.albums, "— none —");
  if (s.type === "productsGrid") return sel("category", "Show", lk.categories, "Product categories (all)");
  if (s.type === "faq") return sel("category", "FAQ category", lk.faqCategories.map((c) => ({ value: c, label: c })), "All categories");
  if (s.type === "hero") return sel("layout", "Layout", [{ value: "split", label: "Text left, image right" }, { value: "centered", label: "Centred over the image" }]);
  if (s.type === "servicesGrid") {
    const only = Array.isArray(d.only) ? (d.only as string[]) : [];
    return (
      <fieldset className="rounded-xl border border-ad-border p-3">
        <legend className="px-1 text-sm font-semibold text-ad-text">Services to show (none ticked = all)</legend>
        <div className="grid gap-1.5">
          {lk.services.map((o) => (
            <label key={o.value} className="flex items-center gap-2 text-sm text-ad-text">
              <input type="checkbox" checked={only.includes(o.value)} onChange={(e) => set({ ...d, only: e.target.checked ? [...only, o.value] : only.filter((x) => x !== o.value) })} className="h-4 w-4 accent-[#2E6BF2]" />
              {o.label}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  return null;
}
const HIDDEN_KEYS: Record<string, string[]> = { form: ["formKey"], gallery: ["album"], productsGrid: ["category"], faq: ["category"], hero: ["layout"], servicesGrid: ["only"] };

function BlockPlaceholder({ pageKey, type }: { pageKey: string; type: string }) {
  const b = getSystemPage(pageKey)?.blocks.find((x) => x.key === systemBlockKey(type));
  return (
    <div className="flex min-h-[120px] items-center gap-4 border-y border-dashed border-royal/30 bg-[repeating-linear-gradient(135deg,#F4F7FE_0_12px,#EEF3FD_12px_24px)] px-6 py-8">
      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-royal text-white">
        <Icon name="layers" size={22} />
      </span>
      <div>
        <p className="font-heading text-lg font-bold text-royal-ink">{b?.label ?? "Built-in block"}</p>
        <p className="text-sm text-ink-muted">Built-in design — shown exactly as on the website. Use Preview to see it here in full.</p>
      </div>
    </div>
  );
}

export function PageEditor({
  page,
  allPages,
  iconNames,
  links,
  lookups,
  savedTemplates,
}: {
  page: Page;
  allPages: Page[];
  iconNames: string[];
  links: { href: string; label: string }[];
  lookups: EditorLookups;
  savedTemplates: SavedTemplate[];
}) {
  const router = useRouter();
  const isSystem = page.kind === "system";
  const initial: PageDraft = { title: page.title, slug: page.slug, parentId: page.parentId ?? null, seo: page.seo, featuredImage: page.featuredImage, noindex: page.noindex, sections: page.sections };
  const hist = useHistory<PageDraft>(initial);
  const draft = hist.value;
  const [status, setStatus] = useState(page.status);
  const [hasChanges, setHasChanges] = useState(!!page.hasDraftChanges);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const dirty = JSON.stringify(draft) !== saved;
  const [selected, setSelected] = useState<string | null>(draft.sections.find((s) => !isSystemType(s.type))?.id ?? draft.sections[0]?.id ?? null);
  const [left, setLeft] = useState<"add" | "layers" | "page">("add");
  const [tab, setTab] = useState<"content" | "design">("content");
  const [device, setDevice] = useState<Device>("desktop");
  const [query, setQuery] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, start] = useTransition();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [versions, setVersions] = useState<PageVersion[] | null>(null);
  const dragFrom = useRef<number | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const setSections = (fn: (ss: Section[]) => Section[]) => hist.set((d) => ({ ...d, sections: fn(d.sections) }));
  const set = (patch: Partial<PageDraft>) => hist.set((d) => ({ ...d, ...patch }));
  const sel = draft.sections.find((s) => s.id === selected) ?? null;
  const path = pagePath({ ...page, slug: draft.slug, parentId: draft.parentId }, allPages);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (!(e.ctrlKey || e.metaKey) || tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key.toLowerCase() === "z" && !e.shiftKey) (e.preventDefault(), hist.undo());
      else if (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey)) (e.preventDefault(), hist.redo());
      else if (e.key.toLowerCase() === "s") (e.preventDefault(), persist(false));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Replay the selected section's entrance animation in the preview when its animation changes.
  const animKey = JSON.stringify(sel?.design?.animation ?? null);
  useEffect(() => {
    const el = sel ? previewRef.current?.querySelector<HTMLElement>(`#s-${sel.id}`) : null;
    if (!el || !sel?.design?.animation?.type || sel.design.animation.type === "none") return;
    el.classList.remove("cms-in");
    void el.offsetWidth;
    const t = window.setTimeout(() => el.classList.add("cms-in"), 60);
    return () => window.clearTimeout(t);
  }, [animKey, sel]);
  useEffect(() => {
    previewRef.current?.querySelectorAll<HTMLElement>("[data-anim-type]").forEach((el) => el.classList.add("cms-in"));
  });

  const move = (from: number, to: number) => {
    if (to < 0 || to >= draft.sections.length) return;
    setSections((ss) => {
      const c = ss.slice();
      const [m] = c.splice(from, 1);
      c.splice(to, 0, m);
      return c;
    });
  };
  const insert = (s: Section) => {
    const i = sel ? draft.sections.findIndex((x) => x.id === sel.id) + 1 : draft.sections.length;
    setSections((ss) => [...ss.slice(0, i), s, ...ss.slice(i)]);
    setSelected(s.id);
    setTab("content");
  };
  const add = (type: string) => {
    const t = getSectionType(type);
    if (t) insert({ id: newId(), type, data: t.blank() });
  };
  const patchSection = (id: string, p: Partial<Section>) => setSections((ss) => ss.map((s) => (s.id === id ? { ...s, ...p } : s)));
  const remove = (id: string) => {
    const s = draft.sections.find((x) => x.id === id);
    if (s && isSystemType(s.type)) return alert("Built-in blocks can't be deleted — hide them instead (eye icon).");
    if (!confirm("Remove this section from the page?")) return;
    setSections((ss) => ss.filter((x) => x.id !== id));
    if (selected === id) setSelected(null);
  };
  const duplicate = (id: string) => {
    const i = draft.sections.findIndex((s) => s.id === id);
    if (i < 0 || isSystemType(draft.sections[i].type)) return;
    const copy: Section = { ...structuredClone(draft.sections[i]), id: newId() };
    setSections((ss) => [...ss.slice(0, i + 1), copy, ...ss.slice(i + 1)]);
    setSelected(copy.id);
  };

  function persist(publish: boolean, then?: () => void) {
    start(async () => {
      const res = await savePageDraft(page.id, JSON.stringify(draft), publish);
      setMsg(res);
      if (res.ok) {
        setSaved(JSON.stringify(draft));
        setStatus(res.status);
        setHasChanges(!publish);
        then?.();
        router.refresh();
      }
    });
  }
  const changeState = (s: "unpublished" | "archived" | "draft") =>
    start(async () => {
      const res = await setPageState(page.id, s);
      setMsg(res);
      if (res.ok) {
        setStatus(s);
        router.refresh();
      }
    });
  const preview = () => persist(false, () => window.open(`/api/preview?path=${encodeURIComponent(path)}`, "_blank", "noopener"));
  const openHistory = () => {
    setHistoryOpen(true);
    setVersions(null);
    start(async () => {
      const r = await pageHistory(page.id);
      setVersions(r.versions);
      if (!r.ok) setMsg({ ok: false, message: r.message ?? "Could not load history." });
    });
  };
  const restore = (v: PageVersion) =>
    confirm(`Restore the version from ${new Date(v.savedAt).toLocaleString()} into the draft? Your current draft is replaced (you can undo by restoring again).`) &&
    start(async () => {
      const res = await restorePageVersion(page.id, v.id);
      setMsg(res);
      if (res.ok) window.location.reload();
    });
  const saveTemplate = (kind: "page" | "section") => {
    const name = prompt(kind === "page" ? "Name for this page template:" : "Name for this section template:");
    if (!name) return;
    start(async () => setMsg(await saveAsTemplate(kind, name, JSON.stringify(kind === "page" ? draft.sections : sel))));
  };

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sectionCatalog.filter((s) => !q || s.label.toLowerCase().includes(q) || s.blurb.toLowerCase().includes(q));
    return Array.from(new Set(list.map((s) => s.group))).map((g) => ({ group: g, items: list.filter((s) => s.group === g) }));
  }, [query]);
  const ownSectionTemplates = savedTemplates.filter((t) => t.kind === "section" && t.section);
  const parents = parentOptions(page, allPages);

  const statusLabel = status === "published" ? (hasChanges || dirty ? "Published · unpublished changes" : "Published") : status[0].toUpperCase() + status.slice(1);

  return (
    <div className="-mx-4 -my-6 flex min-h-[calc(100vh-44px)] flex-col sm:-mx-6 lg:-mx-10 lg:-my-8">
      {/* Top bar */}
      <div className="sticky top-0 z-30 flex flex-wrap items-center gap-2 border-b border-ad-border bg-ad-sidebar px-3 py-2">
        <Link href="/admin/pages" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2 hover:text-white" aria-label="Back to pages">
          <Icon name="arrowRight" size={18} className="rotate-180" />
        </Link>
        <div className="min-w-0">
          <p className="truncate font-heading font-bold text-white">
            {draft.title || "Untitled page"} {isSystem ? <span className="ml-1 rounded bg-ad-panel2 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-ad-muted">Built-in</span> : null}
          </p>
          <p className="font-mono text-xs text-ad-muted">{path}</p>
        </div>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[status]}`}>
          {statusLabel}
          {dirty ? " · not saved" : ""}
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={hist.undo} disabled={!hist.canUndo} title="Undo (Ctrl+Z)" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ad-text hover:bg-ad-panel2 disabled:opacity-30">
            <Icon name="undo" size={16} />
            <span className="sr-only">Undo</span>
          </button>
          <button type="button" onClick={hist.redo} disabled={!hist.canRedo} title="Redo (Ctrl+Y)" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ad-text hover:bg-ad-panel2 disabled:opacity-30">
            <Icon name="redo" size={16} />
            <span className="sr-only">Redo</span>
          </button>
          <div className="mx-1 hidden items-center gap-0.5 rounded-lg border border-ad-border bg-ad-panel p-0.5 sm:flex">
            {(Object.keys(DEVICES) as Device[]).map((d) => (
              <button key={d} type="button" onClick={() => setDevice(d)} aria-pressed={device === d} className={`rounded px-2 py-1 text-xs font-semibold ${device === d ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>
                {DEVICES[d].label}
              </button>
            ))}
          </div>
          <button type="button" onClick={openHistory} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm text-ad-text hover:bg-ad-panel2" title="Version history">
            <Icon name="history" size={16} /> History
          </button>
          <button type="button" disabled={busy} onClick={preview} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm text-ad-text hover:bg-ad-panel2" title="Save the draft and open it as visitors would see it">
            <Icon name="eye" size={16} /> Preview
          </button>
          <button type="button" disabled={busy || !dirty} onClick={() => persist(false)} className="h-9 rounded-lg border border-ad-border bg-ad-panel px-3 text-sm font-semibold text-ad-text hover:bg-ad-panel2 disabled:opacity-40">
            {busy ? "Saving…" : "Save draft"}
          </button>
          <button type="button" disabled={busy || (!dirty && !hasChanges && status === "published")} onClick={() => persist(true)} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ad-quick px-4 text-sm font-bold text-ad-sidebar hover:brightness-105 disabled:opacity-40">
            <Icon name="check" size={16} /> Publish
          </button>
        </div>
        {msg ? (
          <p role="status" className={`w-full text-xs ${msg.ok ? "text-emerald-400" : "text-red-400"}`}>
            {msg.message}
          </p>
        ) : null}
      </div>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[250px_minmax(0,1fr)_330px]">
        {/* Left */}
        <aside className="border-b border-ad-border bg-ad-sidebar lg:border-b-0 lg:border-r">
          <div role="tablist" className="flex gap-1 p-2">
            {(["add", "layers", "page"] as const).map((k) => (
              <button key={k} role="tab" aria-selected={left === k} type="button" onClick={() => setLeft(k)} className={`flex-1 rounded-lg px-2 py-1.5 text-sm font-semibold capitalize ${left === k ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>
                {k}
              </button>
            ))}
          </div>
          <div className="max-h-[calc(100vh-150px)] overflow-y-auto px-3 pb-6">
            {left === "add" ? (
              <>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search sections…" className="mb-3 h-9 w-full rounded-lg border border-ad-border bg-ad-panel px-3 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none" />
                <p className="mb-2 text-[11px] text-ad-muted">New sections are added after the selected one.</p>
                {groups.map((g) => (
                  <div key={g.group} className="mb-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ad-muted">{g.group}</p>
                    <ul className="grid grid-cols-2 gap-2">
                      {g.items.map((it) => (
                        <li key={it.type}>
                          <button type="button" onClick={() => add(it.type)} title={it.blurb} className="flex h-full w-full flex-col items-center gap-1.5 rounded-xl border border-ad-border bg-ad-panel p-2.5 text-center hover:border-ad-accent/40 hover:bg-ad-panel2">
                            <Icon name={it.icon} size={18} className="text-ad-accent" />
                            <span className="text-xs font-semibold leading-tight text-ad-text">{it.label}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {!query ? (
                  <div className="mb-4">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ad-muted">Styled section templates</p>
                    <ul className="grid gap-1.5">
                      {SECTION_TEMPLATES.map((t) => (
                        <li key={t.id}>
                          <button type="button" onClick={() => insert(t.section())} title={t.description} className="flex w-full items-center gap-2 rounded-lg border border-ad-border bg-ad-panel px-2.5 py-2 text-left text-xs font-semibold text-ad-text hover:border-ad-accent/40 hover:bg-ad-panel2">
                            <Icon name="template" size={14} className="shrink-0 text-ad-accent" /> {t.name}
                          </button>
                        </li>
                      ))}
                      {ownSectionTemplates.map((t) => (
                        <li key={t.id}>
                          <button type="button" onClick={() => insert({ ...structuredClone(t.section!), id: newId() })} title={t.description || "Your saved template"} className="flex w-full items-center gap-2 rounded-lg border border-ad-accent/30 bg-ad-panel px-2.5 py-2 text-left text-xs font-semibold text-ad-text hover:bg-ad-panel2">
                            <Icon name="star" size={14} className="shrink-0 text-ad-accent" /> {t.name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </>
            ) : left === "layers" ? (
              <ol className="grid gap-1">
                {draft.sections.map((s, i) => {
                  const label = isSystemType(s.type) ? (getSystemPage(page.systemKey ?? "")?.blocks.find((b) => b.key === systemBlockKey(s.type))?.label ?? s.type) : (s.label || getSectionType(s.type)?.label || s.type);
                  return (
                    <li
                      key={s.id}
                      draggable
                      onDragStart={() => (dragFrom.current = i)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragFrom.current !== null) move(dragFrom.current, i);
                        dragFrom.current = null;
                      }}
                      className={`flex items-center gap-1 rounded-lg border px-1.5 py-1.5 text-sm ${selected === s.id ? "border-ad-accent/50 bg-ad-panel2 text-white" : "border-transparent text-ad-text hover:bg-white/5"} ${s.hidden ? "opacity-50" : ""}`}
                    >
                      <Icon name="drag" size={14} className="shrink-0 cursor-grab text-ad-muted" />
                      <button type="button" onClick={() => setSelected(s.id)} className="min-w-0 flex-1 truncate text-left">
                        {isSystemType(s.type) ? <Icon name="layers" size={12} className="mr-1 inline text-ad-accent" /> : null}
                        {label}
                      </button>
                      <button type="button" onClick={() => patchSection(s.id, { hidden: !s.hidden || undefined })} title={s.hidden ? "Show" : "Hide"} className="text-ad-muted hover:text-white">
                        <Icon name={s.hidden ? "eyeOff" : "eye"} size={14} />
                      </button>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <div className="grid gap-4 pt-1">
                <label className="block text-sm font-semibold text-ad-text">
                  Page name
                  <input value={draft.title} disabled={isSystem} onChange={(e) => set({ title: e.target.value })} className={INPUT} />
                </label>
                {!isSystem ? (
                  <>
                    <label className="block text-sm font-semibold text-ad-text">
                      Parent page
                      <select value={draft.parentId ?? ""} onChange={(e) => set({ parentId: e.target.value || null })} className={INPUT}>
                        <option value="">— None (top level) —</option>
                        {parents.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label} ({p.path})
                          </option>
                        ))}
                      </select>
                      <span className="mt-1 block text-xs font-normal text-ad-muted">Sets the web address and breadcrumbs only. Add the page to a menu in Menus &amp; navigation.</span>
                    </label>
                    <label className="block text-sm font-semibold text-ad-text">
                      Web address (slug)
                      <input value={draft.slug} onChange={(e) => set({ slug: e.target.value })} className={`${INPUT} font-mono`} />
                      <span className="mt-1 block break-all font-mono text-xs font-normal text-ad-muted">{path}</span>
                    </label>
                  </>
                ) : null}
                <label className="block text-sm font-semibold text-ad-text">
                  SEO title <span className="font-normal text-ad-muted">({draft.seo.title.length}/60)</span>
                  <input value={draft.seo.title} onChange={(e) => set({ seo: { ...draft.seo, title: e.target.value } })} placeholder={draft.title} className={INPUT} />
                </label>
                <label className="block text-sm font-semibold text-ad-text">
                  SEO description <span className="font-normal text-ad-muted">({draft.seo.description.length}/160)</span>
                  <textarea value={draft.seo.description} onChange={(e) => set({ seo: { ...draft.seo, description: e.target.value } })} rows={3} className={`${INPUT} h-auto py-2`} />
                </label>
                <ImageField k="Featured image (social sharing)" value={draft.featuredImage?.src ?? ""} onChange={(v) => set({ featuredImage: v ? { src: v, alt: draft.featuredImage?.alt ?? draft.title } : undefined })} hint="Shown when the page is shared on WhatsApp, Facebook, LinkedIn…" />
                <label className="flex items-center gap-2 text-sm font-semibold text-ad-text">
                  <input type="checkbox" checked={!!draft.noindex} onChange={(e) => set({ noindex: e.target.checked || undefined })} className="h-4 w-4 accent-[#2E6BF2]" />
                  Hide from search engines
                </label>
                <div className="grid gap-2 border-t border-ad-border pt-4">
                  <button type="button" onClick={() => saveTemplate("page")} className="inline-flex items-center gap-2 rounded-lg border border-ad-border px-3 py-2 text-sm font-semibold text-ad-text hover:bg-ad-panel2">
                    <Icon name="template" size={16} /> Save page as template
                  </button>
                  {!isSystem && status === "published" ? (
                    <button type="button" onClick={() => confirm("Unpublish this page? Visitors will get “page not found”.") && changeState("unpublished")} className="rounded-lg border border-ad-border px-3 py-2 text-sm font-semibold text-ad-text hover:bg-ad-panel2">
                      Unpublish
                    </button>
                  ) : null}
                  {!isSystem && status !== "archived" ? (
                    <button type="button" onClick={() => confirm("Archive this page? It is taken off the website and moved to the Archived tab.") && changeState("archived")} className="rounded-lg border border-ad-border px-3 py-2 text-sm font-semibold text-ad-text hover:bg-ad-panel2">
                      Archive
                    </button>
                  ) : null}
                  {!isSystem && status === "archived" ? (
                    <button type="button" onClick={() => changeState("draft")} className="rounded-lg border border-ad-border px-3 py-2 text-sm font-semibold text-ad-text hover:bg-ad-panel2">
                      Restore from archive (as draft)
                    </button>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Middle: live preview */}
        <div className="min-w-0 overflow-y-auto bg-[#0D1424] p-3 lg:p-5">
          <div ref={previewRef} className="cms-anim-ready mx-auto overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black/40 transition-[max-width]" style={{ maxWidth: DEVICES[device].w }}>
            {draft.sections.length ? (
              draft.sections.map((s, i) => {
                const active = selected === s.id;
                return (
                  <div key={s.id} className={`relative ${active ? "outline outline-2 -outline-offset-2 outline-ad-bright" : "hover:outline hover:outline-1 hover:-outline-offset-1 hover:outline-ad-bright/50"} ${s.hidden ? "opacity-40" : ""}`}>
                    {isSystemType(s.type) ? (
                      <SectionView section={s} ctx={{ preview: true, page, pages: allPages }} system={<BlockPlaceholder pageKey={page.systemKey ?? ""} type={s.type} />} />
                    ) : (
                      <SectionView section={s} ctx={{ preview: true, page, pages: allPages }} />
                    )}
                    <button type="button" aria-label={`Select section ${i + 1}`} onClick={() => setSelected(s.id)} className="absolute inset-0 z-10 cursor-pointer" />
                    {s.hidden ? <span className="absolute left-2 top-2 z-20 rounded bg-black/70 px-2 py-0.5 text-xs font-semibold text-white">Hidden</span> : null}
                    {active ? (
                      <div className="absolute right-2 top-2 z-20 flex items-center gap-0.5 rounded-lg bg-ad-sidebar/95 p-1 text-white shadow-lg ring-1 ring-ad-border">
                        <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="rounded px-1.5 py-0.5 hover:bg-ad-panel2 disabled:opacity-30" title="Move up">↑</button>
                        <button type="button" onClick={() => move(i, i + 1)} disabled={i === draft.sections.length - 1} className="rounded px-1.5 py-0.5 hover:bg-ad-panel2 disabled:opacity-30" title="Move down">↓</button>
                        <button type="button" onClick={() => patchSection(s.id, { hidden: !s.hidden || undefined })} className="rounded px-1.5 py-0.5 hover:bg-ad-panel2" title={s.hidden ? "Show" : "Hide"}>
                          <Icon name={s.hidden ? "eyeOff" : "eye"} size={14} />
                        </button>
                        {!isSystemType(s.type) ? (
                          <>
                            <button type="button" onClick={() => duplicate(s.id)} className="rounded px-1.5 py-0.5 hover:bg-ad-panel2" title="Duplicate">
                              <Icon name="copy" size={14} />
                            </button>
                            <button type="button" onClick={() => remove(s.id)} className="rounded px-1.5 py-0.5 text-red-300 hover:bg-red-500/15" title="Delete">
                              <Icon name="trash" size={14} />
                            </button>
                          </>
                        ) : null}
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
          <div className="max-h-[calc(100vh-110px)] overflow-y-auto p-4">
            {!sel ? (
              <p className="text-sm text-ad-muted">Select a section in the preview to edit its content and design. Page name, address and SEO are under “Page” on the left.</p>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-lg font-bold text-white">{isSystemType(sel.type) ? getSystemPage(page.systemKey ?? "")?.blocks.find((b) => b.key === systemBlockKey(sel.type))?.label : getSectionType(sel.type)?.label ?? sel.type}</h2>
                  <label className="flex items-center gap-1.5 text-xs text-ad-muted">
                    <input type="checkbox" checked={!sel.hidden} onChange={(e) => patchSection(sel.id, { hidden: e.target.checked ? undefined : true })} className="h-4 w-4 accent-[#2E6BF2]" /> Visible
                  </label>
                </div>
                <div role="tablist" className="mt-3 flex gap-1 rounded-lg bg-ad-panel p-1">
                  {(["content", "design"] as const).map((k) => (
                    <button key={k} role="tab" aria-selected={tab === k} type="button" onClick={() => setTab(k)} className={`flex-1 rounded-md py-1.5 text-sm font-semibold capitalize ${tab === k ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>
                      {k}
                    </button>
                  ))}
                </div>
                <div className="mt-4">
                  {tab === "content" ? (
                    isSystemType(sel.type) ? (
                      (() => {
                        const b = getSystemPage(page.systemKey ?? "")?.blocks.find((x) => x.key === systemBlockKey(sel.type));
                        return (
                          <div className="grid gap-3 text-sm text-ad-muted">
                            <p>This block keeps its built-in layout. Its words and pictures come from your content:</p>
                            {b?.editHref ? (
                              <Link href={b.editHref} className="inline-flex items-center gap-2 rounded-lg bg-ad-bright px-3 py-2 font-semibold text-white hover:brightness-110">
                                <Icon name="arrowRight" size={14} /> {b.editLabel}
                              </Link>
                            ) : null}
                            <p>You can hide it, move it, put new sections around it, and change its spacing, colours and animation on the Design tab.</p>
                          </div>
                        );
                      })()
                    ) : (
                      <div className="grid gap-4">
                        <SectionExtras s={sel} set={(d) => patchSection(sel.id, { data: d })} lk={lookups} />
                        <SchemaFields
                          value={Object.fromEntries(Object.entries(sel.data).filter(([k]) => !(HIDDEN_KEYS[sel.type] ?? []).includes(k)))}
                          onChange={(v) => patchSection(sel.id, { data: { ...sel.data, ...v } })}
                          iconNames={iconNames}
                          links={links}
                        />
                        <button type="button" onClick={() => saveTemplate("section")} className="inline-flex items-center justify-center gap-2 rounded-lg border border-ad-border px-3 py-2 text-sm font-semibold text-ad-text hover:bg-ad-panel2">
                          <Icon name="template" size={14} /> Save section as template
                        </button>
                      </div>
                    )
                  ) : (
                    <DesignPanel design={sel.design} isSystem={isSystemType(sel.type)} onChange={(d: SectionDesign | undefined) => patchSection(sel.id, { design: d })} />
                  )}
                </div>
              </>
            )}
          </div>
        </aside>
      </div>

      {historyOpen ? (
        <div role="dialog" aria-modal="true" aria-label="Version history" className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 sm:p-10" onClick={() => setHistoryOpen(false)}>
          <div className="w-full max-w-2xl rounded-2xl border border-ad-border bg-ad-bg p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-white">Version history</h2>
              <button type="button" onClick={() => setHistoryOpen(false)} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ad-text hover:bg-ad-panel2">
                <Icon name="close" size={18} />
              </button>
            </div>
            <p className="mt-1 text-sm text-ad-muted">Every save is kept. Restoring copies that version into the draft — publish it to make it live.</p>
            <ul className="mt-4 divide-y divide-ad-border rounded-xl border border-ad-border">
              {versions === null ? <li className="p-4 text-sm text-ad-muted">Loading…</li> : null}
              {versions?.length === 0 ? <li className="p-4 text-sm text-ad-muted">No earlier versions yet.</li> : null}
              {versions?.map((v) => (
                <li key={v.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ad-text">{new Date(v.savedAt).toLocaleString()}</p>
                    <p className="truncate text-xs text-ad-muted">
                      {v.note} · {v.savedBy} · {v.status} · {v.sections} sections
                    </p>
                  </div>
                  <button type="button" onClick={() => restore(v)} className="rounded-lg border border-ad-border px-3 py-1.5 text-xs font-semibold text-ad-text hover:bg-ad-panel2">
                    Restore
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
