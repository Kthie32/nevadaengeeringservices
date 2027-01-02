"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { saveMenus } from "@/server/actions/cms";
import { useHistory } from "@/components/admin/useHistory";
import { Icon } from "@/components/shared/Icon";
import { LOCATIONS, newMenuItemId, type Menu, type MenuItem } from "@/lib/cms/menus";

/**
 * Website → Menus & navigation. Visual editor for every menu: drag to reorder, indent/outdent to
 * build dropdowns (up to 3 levels), add pages or external links, rename, hide, open in a new tab,
 * header action button. Removing an item never deletes the page.
 */

type Flat = { item: MenuItem; depth: number };
type Picker = { href: string; label: string; group: string };

function flatten(items: MenuItem[], depth = 0): Flat[] {
  return items.flatMap((i) => [{ item: { ...i, children: undefined }, depth }, ...flatten(i.children ?? [], depth + 1)]);
}
function nest(flat: Flat[]): MenuItem[] {
  const root: MenuItem[] = [];
  const stack: { depth: number; item: MenuItem }[] = [];
  for (const f of flat) {
    const node: MenuItem = { ...f.item, children: [] };
    while (stack.length && stack[stack.length - 1].depth >= f.depth) stack.pop();
    const depth = stack.length ? Math.min(f.depth, stack[stack.length - 1].depth + 1) : 0;
    (stack.length ? stack[stack.length - 1].item.children! : root).push(node);
    stack.push({ depth, item: node });
  }
  const clean = (l: MenuItem[]): MenuItem[] => l.map((i) => ({ ...i, children: i.children?.length ? clean(i.children) : undefined }));
  return clean(root);
}

const INPUT = "h-9 w-full rounded-lg border border-ad-border bg-ad-panel px-2.5 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none";

export function MenuEditor({ initial, pages }: { initial: Menu[]; pages: Picker[] }) {
  const router = useRouter();
  const hist = useHistory<Menu[]>(initial);
  const menus = hist.value;
  const [active, setActive] = useState(initial[0]?.id ?? "header");
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, start] = useTransition();
  const [open, setOpen] = useState<string | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [ext, setExt] = useState({ label: "", href: "https://" });
  const dirty = JSON.stringify(menus) !== saved;

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const menu = menus.find((m) => m.id === active) ?? menus[0];
  const flat = useMemo(() => flatten(menu?.items ?? []), [menu]);
  const setMenu = (patch: Partial<Menu>) => hist.set((ms) => ms.map((m) => (m.id === menu.id ? { ...m, ...patch } : m)));
  const setFlat = (f: Flat[]) => setMenu({ items: nest(f) });
  const patchItem = (i: number, p: Partial<MenuItem>) => setFlat(flat.map((f, j) => (j === i ? { ...f, item: { ...f.item, ...p } } : f)));
  const move = (from: number, to: number) => {
    if (to < 0 || to >= flat.length || from === to) return;
    // move the item together with its sub-items
    const end = flat.findIndex((f, k) => k > from && f.depth <= flat[from].depth);
    const block = flat.slice(from, end < 0 ? flat.length : end);
    const rest = flat.filter((_, k) => k < from || k >= from + block.length);
    const target = to > from ? Math.min(rest.length, to - block.length + 1) : to;
    const shift = (rest[target - 1]?.depth ?? -1) + 1 < block[0].depth ? (rest[target - 1]?.depth ?? -1) + 1 - block[0].depth : 0;
    setFlat([...rest.slice(0, target), ...block.map((b) => ({ ...b, depth: Math.max(0, b.depth + shift) })), ...rest.slice(target)]);
  };
  const indent = (i: number, d: 1 | -1) => {
    const f = flat[i];
    const prev = flat[i - 1];
    const nd = f.depth + d;
    if (nd < 0 || nd > 2 || (d === 1 && (!prev || prev.depth < f.depth))) return;
    const end = flat.findIndex((x, k) => k > i && x.depth <= f.depth);
    setFlat(flat.map((x, k) => (k >= i && (end < 0 || k < end) ? { ...x, depth: Math.min(2, Math.max(0, x.depth + d)) } : x)));
  };
  const removeItem = (i: number) => {
    const end = flat.findIndex((x, k) => k > i && x.depth <= flat[i].depth);
    const n = (end < 0 ? flat.length : end) - i;
    if (n > 1 && !confirm(`Remove “${flat[i].item.label}” and its ${n - 1} sub-item(s) from this menu? (The pages themselves are not deleted.)`)) return;
    setFlat(flat.filter((_, k) => k < i || k >= i + n));
  };
  const addItem = (label: string, href: string, newTab = false) => {
    setFlat([...flat, { item: { id: newMenuItemId(), label, href, ...(newTab ? { newTab: true } : {}) }, depth: 0 }]);
  };
  const addMenu = () => {
    const name = prompt("Name of the new menu (e.g. “Services sidebar”):");
    if (!name) return;
    const m: Menu = { id: `m${Date.now().toString(36)}`, name, location: "custom", items: [] };
    hist.set((ms) => [...ms, m]);
    setActive(m.id);
  };
  const save = () =>
    start(async () => {
      const r = await saveMenus(JSON.stringify(menus));
      setMsg(r);
      if (r.ok) {
        setSaved(JSON.stringify(menus));
        router.refresh();
      }
    });

  const filtered = pages.filter((p) => !q || p.label.toLowerCase().includes(q.toLowerCase()) || p.href.includes(q.toLowerCase()));
  const loc = LOCATIONS.find((l) => l.id === menu?.location);

  if (!menu) return null;
  return (
    <div className="mx-auto max-w-6xl pb-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Menus &amp; navigation</h1>
          <p className="mt-2 max-w-2xl text-ad-muted">Decide which pages appear where. Drag to reorder; use the arrows to make an item a dropdown under the one above it. Removing an item never deletes the page.</p>
        </div>
        <button type="button" onClick={addMenu} className="inline-flex h-10 items-center gap-2 rounded-xl border border-ad-border px-4 text-sm font-semibold text-ad-text hover:bg-ad-panel2">
          <Icon name="plus" size={16} /> New menu
        </button>
      </div>

      <div role="tablist" className="mt-6 flex flex-wrap gap-1 rounded-xl border border-ad-border bg-ad-panel p-1">
        {menus.map((m) => (
          <button key={m.id} role="tab" aria-selected={m.id === menu.id} type="button" onClick={() => setActive(m.id)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${m.id === menu.id ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>
            {m.name}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-2xl border border-ad-border bg-ad-panel p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <input aria-label="Menu name" value={menu.name} onChange={(e) => setMenu({ name: e.target.value })} className={`${INPUT} max-w-xs font-semibold`} />
            <select aria-label="Menu location" value={menu.location} onChange={(e) => setMenu({ location: e.target.value as Menu["location"] })} className={`${INPUT} max-w-[240px]`}>
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  Shown in: {l.label}
                </option>
              ))}
            </select>
            {menu.location === "custom" ? (
              <button type="button" onClick={() => confirm(`Delete the menu “${menu.name}”?`) && (hist.set((ms) => ms.filter((m) => m.id !== menu.id)), setActive("header"))} className="ml-auto text-sm text-red-300 hover:underline">
                Delete menu
              </button>
            ) : null}
          </div>
          <p className="mt-2 text-xs text-ad-muted">{loc?.help}{menu.location === "custom" ? ` Menu id: ${menu.id}` : ""}</p>

          {menu.location === "mobile" ? (
            <label className="mt-4 flex items-center gap-2 rounded-xl bg-ad-panel2 p-3 text-sm text-ad-text">
              <input type="checkbox" checked={!!menu.useHeader} onChange={(e) => setMenu({ useHeader: e.target.checked || undefined })} className="h-4 w-4 accent-[#2E6BF2]" />
              Use the main header menu on phones (recommended). Untick to build a separate phone menu below.
            </label>
          ) : null}

          {menu.location === "header" ? (
            <fieldset className="mt-4 grid gap-2 rounded-xl border border-ad-border p-3 sm:grid-cols-[auto_1fr_1fr] sm:items-center">
              <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-ad-muted">Header action button</legend>
              <label className="flex items-center gap-2 text-sm text-ad-text">
                <input type="checkbox" checked={menu.cta?.show ?? true} onChange={(e) => setMenu({ cta: { label: menu.cta?.label ?? "Get a Quote", href: menu.cta?.href ?? "/quote", show: e.target.checked } })} className="h-4 w-4 accent-[#2E6BF2]" />
                Show
              </label>
              <input aria-label="Button text" value={menu.cta?.label ?? "Get a Quote"} onChange={(e) => setMenu({ cta: { show: menu.cta?.show ?? true, href: menu.cta?.href ?? "/quote", label: e.target.value } })} className={INPUT} placeholder="Get a Quote" />
              <input aria-label="Button link" value={menu.cta?.href ?? "/quote"} onChange={(e) => setMenu({ cta: { show: menu.cta?.show ?? true, label: menu.cta?.label ?? "Get a Quote", href: e.target.value } })} className={`${INPUT} font-mono`} placeholder="/quote" />
            </fieldset>
          ) : null}

          {menu.location === "mobile" && menu.useHeader ? null : (
            <ol className="mt-4 grid gap-1.5" aria-label="Menu items">
              {flat.map((f, i) => {
                const isOpen = open === f.item.id;
                return (
                  <li
                    key={f.item.id + i}
                    draggable
                    onDragStart={() => setDrag(i)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (drag !== null) move(drag, i);
                      setDrag(null);
                    }}
                    style={{ marginLeft: f.depth * 28 }}
                    className={`rounded-xl border bg-ad-bg ${drag === i ? "border-ad-accent" : "border-ad-border"} ${f.item.hidden ? "opacity-50" : ""}`}
                  >
                    <div className="flex items-center gap-1.5 px-2 py-2">
                      <Icon name="drag" size={16} className="shrink-0 cursor-grab text-ad-muted" />
                      {f.depth ? <span className="text-xs text-ad-muted">└</span> : null}
                      <button type="button" onClick={() => setOpen(isOpen ? null : f.item.id)} className="min-w-0 flex-1 text-left">
                        <span className="block truncate text-sm font-semibold text-white">{f.item.label}</span>
                        <span className="block truncate font-mono text-[11px] text-ad-muted">
                          {f.item.href}
                          {f.item.mega ? " · services mega menu" : ""}
                          {f.item.newTab ? " · new tab" : ""}
                        </span>
                      </button>
                      <button type="button" title="Move out (one level up)" onClick={() => indent(i, -1)} disabled={!f.depth} className="rounded p-1 text-ad-muted hover:bg-ad-panel2 hover:text-white disabled:opacity-20">
                        <Icon name="outdent" size={15} />
                      </button>
                      <button type="button" title="Move in (make it a dropdown item of the one above)" onClick={() => indent(i, 1)} disabled={!i || f.depth >= 2 || flat[i - 1].depth < f.depth} className="rounded p-1 text-ad-muted hover:bg-ad-panel2 hover:text-white disabled:opacity-20">
                        <Icon name="indent" size={15} />
                      </button>
                      <button type="button" title="Move up" onClick={() => move(i, i - 1)} disabled={!i} className="rounded px-1.5 text-ad-muted hover:bg-ad-panel2 hover:text-white disabled:opacity-20">↑</button>
                      <button type="button" title="Move down" onClick={() => move(i, i + 1)} disabled={i === flat.length - 1} className="rounded px-1.5 text-ad-muted hover:bg-ad-panel2 hover:text-white disabled:opacity-20">↓</button>
                      <button type="button" title={f.item.hidden ? "Show in menu" : "Hide (keep for later)"} onClick={() => patchItem(i, { hidden: !f.item.hidden || undefined })} className="rounded p-1 text-ad-muted hover:bg-ad-panel2 hover:text-white">
                        <Icon name={f.item.hidden ? "eyeOff" : "eye"} size={15} />
                      </button>
                      <button type="button" title="Remove from menu" onClick={() => removeItem(i)} className="rounded p-1 text-red-300/80 hover:bg-red-500/10 hover:text-red-300">
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                    {isOpen ? (
                      <div className="grid gap-2 border-t border-ad-border p-3 sm:grid-cols-2">
                        <label className="text-xs font-semibold text-ad-muted">
                          Navigation label
                          <input value={f.item.label} onChange={(e) => patchItem(i, { label: e.target.value })} className={`mt-1 ${INPUT}`} />
                        </label>
                        <label className="text-xs font-semibold text-ad-muted">
                          Link destination
                          <input value={f.item.href} onChange={(e) => patchItem(i, { href: e.target.value })} list="menu-pages" className={`mt-1 ${INPUT} font-mono`} />
                        </label>
                        <label className="flex items-center gap-2 text-sm text-ad-text">
                          <input type="checkbox" checked={!!f.item.newTab} onChange={(e) => patchItem(i, { newTab: e.target.checked || undefined })} className="h-4 w-4 accent-[#2E6BF2]" /> Open in a new tab
                        </label>
                        {menu.location === "header" && f.depth === 0 ? (
                          <label className="flex items-center gap-2 text-sm text-ad-text">
                            <input type="checkbox" checked={!!f.item.mega} onChange={(e) => patchItem(i, { mega: e.target.checked || undefined })} className="h-4 w-4 accent-[#2E6BF2]" /> Show all services as a mega menu
                          </label>
                        ) : null}
                      </div>
                    ) : null}
                  </li>
                );
              })}
              {!flat.length ? <li className="rounded-xl border border-dashed border-ad-border p-6 text-center text-sm text-ad-muted">This menu is empty — add pages from the right.</li> : null}
            </ol>
          )}
          <datalist id="menu-pages">
            {pages.map((p) => (
              <option key={p.href} value={p.href}>
                {p.label}
              </option>
            ))}
          </datalist>
        </section>

        <aside className="grid h-fit gap-4">
          <section className="rounded-2xl border border-ad-border bg-ad-panel p-4">
            <h2 className="font-semibold text-white">Add pages</h2>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages…" className={`mt-3 ${INPUT}`} />
            <ul className="mt-2 max-h-72 overflow-y-auto">
              {filtered.map((p) => (
                <li key={p.href} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-ad-text">{p.label}</span>
                    <span className="block truncate font-mono text-[11px] text-ad-muted">{p.href}</span>
                  </span>
                  <button type="button" disabled={menu.location === "mobile" && menu.useHeader} onClick={() => addItem(p.label.replace(/^(Page|Service|News): /, ""), p.href)} className="rounded-md bg-ad-panel2 px-2 py-1 text-xs font-semibold text-ad-accent hover:bg-ad-bright hover:text-white disabled:opacity-30">
                    Add
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-2xl border border-ad-border bg-ad-panel p-4">
            <h2 className="font-semibold text-white">Add a custom or external link</h2>
            <input value={ext.label} onChange={(e) => setExt({ ...ext, label: e.target.value })} placeholder="Label (e.g. Our catalogue)" className={`mt-3 ${INPUT}`} />
            <input value={ext.href} onChange={(e) => setExt({ ...ext, href: e.target.value })} placeholder="https://… or /page" className={`mt-2 ${INPUT} font-mono`} />
            <button type="button" disabled={!ext.label || ext.href.length < 2 || (menu.location === "mobile" && menu.useHeader)} onClick={() => (addItem(ext.label, ext.href, /^https?:/.test(ext.href)), setExt({ label: "", href: "https://" }))} className="mt-2 w-full rounded-lg bg-ad-bright px-3 py-2 text-sm font-semibold text-white disabled:opacity-40">
              Add link
            </button>
          </section>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ad-border bg-ad-sidebar/95 backdrop-blur lg:left-[248px]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6">
          <button type="button" onClick={hist.undo} disabled={!hist.canUndo} className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-ad-text hover:bg-ad-panel2 disabled:opacity-30">
            <Icon name="undo" size={16} /> Undo
          </button>
          <button type="button" onClick={hist.redo} disabled={!hist.canRedo} className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-ad-text hover:bg-ad-panel2 disabled:opacity-30">
            <Icon name="redo" size={16} /> Redo
          </button>
          <span role="status" className={`text-sm ${msg && !msg.ok ? "text-red-400" : msg?.ok && !dirty ? "text-emerald-400" : "text-ad-muted"}`}>
            {busy ? "Saving…" : msg && (!dirty || !msg.ok) ? msg.message : dirty ? "Unsaved changes." : "All changes published."}
          </span>
          <a href="/" target="_blank" rel="noreferrer" className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-ad-accent hover:bg-ad-panel2">
            <Icon name="external" size={16} /> View website
          </a>
          <button type="button" disabled={!dirty || busy} onClick={save} className="h-10 rounded-full bg-ad-bright px-6 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-40">
            Save &amp; publish menus
          </button>
        </div>
      </div>
    </div>
  );
}
