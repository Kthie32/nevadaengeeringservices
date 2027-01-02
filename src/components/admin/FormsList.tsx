"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { createForm, deleteForm, duplicateForm } from "@/server/actions/data";
import { Icon } from "@/components/shared/Icon";

type Row = { id: string; key: string; name: string; usedFor: string; active: boolean; updatedAt: string; fieldCount: number; messages: number };

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function FormsList({ forms }: { forms: Row[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return forms.filter((f) => !q || f.name.toLowerCase().includes(q) || f.key.includes(q));
  }, [forms, query]);

  const newForm = () => start(async () => { const r = await createForm(); if (r.ok && r.id) router.push(`/admin/forms/${r.id}`); });
  const act = (fn: () => Promise<{ ok: boolean; message?: string; id?: string }>, goId?: boolean) =>
    start(async () => {
      const r = await fn();
      setMsg(r.message ?? null);
      if (r.ok) { setMenu(null); if (goId && r.id) router.push(`/admin/forms/${r.id}`); else router.refresh(); }
    });

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-heading text-3xl font-bold text-white">Forms</h1>
      <p className="mt-2 max-w-2xl text-ad-muted">Build forms by dragging fields, then place them on any page with the page builder. The Contact and Quote forms already power the website.</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-56">
          <span className="sr-only">Search forms</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" className="h-10 w-full rounded-lg border border-ad-border bg-ad-panel px-4 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none" />
        </label>
        <a href="/admin/templates" onClick={(e) => { e.preventDefault(); router.push("/admin/templates"); }} className="inline-flex h-10 items-center gap-2 rounded-lg border border-ad-border px-4 text-sm font-semibold text-ad-text hover:bg-ad-panel2"><Icon name="template" size={16} /> From a template</a>
        <button type="button" disabled={busy} onClick={newForm} className="inline-flex h-10 items-center gap-2 rounded-lg bg-ad-quick px-4 text-sm font-bold text-ad-sidebar hover:brightness-105 disabled:opacity-60"><Icon name="plus" size={16} /> New form</button>
      </div>
      {msg ? <p className="mt-3 text-sm text-ad-muted" role="status">{msg}</p> : null}

      <div className="mt-4 overflow-hidden rounded-2xl border border-ad-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-ad-panel text-xs uppercase tracking-wide text-ad-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Form</th>
              <th className="px-4 py-3 font-semibold">Used for</th>
              <th className="px-4 py-3 text-right font-semibold">Fields</th>
              <th className="px-4 py-3 text-right font-semibold">Messages</th>
              <th className="px-4 py-3 font-semibold">Active</th>
              <th className="hidden px-4 py-3 font-semibold sm:table-cell">Updated</th>
              <th className="px-2 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-ad-border bg-ad-panel/50">
            {rows.map((f) => (
              <tr key={f.id} className="group hover:bg-ad-panel2/40">
                <td className="px-4 py-3">
                  <button type="button" onClick={() => router.push(`/admin/forms/${f.id}`)} className="text-left">
                    <span className="block font-semibold text-white group-hover:text-ad-accent">{f.name}</span>
                    <span className="block font-mono text-xs text-ad-muted">Key: {f.key}</span>
                  </button>
                </td>
                <td className="px-4 py-3"><span className="rounded-md bg-ad-panel2 px-2 py-0.5 text-xs font-semibold text-ad-text ring-1 ring-ad-border">{f.usedFor}</span></td>
                <td className="px-4 py-3 text-right text-ad-muted">{f.fieldCount}</td>
                <td className="px-4 py-3 text-right text-ad-muted">{f.messages}</td>
                <td className="px-4 py-3"><span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${f.active ? "text-emerald-300" : "text-ad-muted"}`}><span className={`h-1.5 w-1.5 rounded-full ${f.active ? "bg-emerald-400" : "bg-ad-muted"}`} /> {f.active ? "On" : "Off"}</span></td>
                <td className="hidden px-4 py-3 text-ad-muted sm:table-cell">{fmt(f.updatedAt)}</td>
                <td className="relative px-2 py-3 text-right">
                  <button type="button" aria-label="Actions" onClick={() => setMenu(menu === f.id ? null : f.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2 hover:text-white">⋯</button>
                  {menu === f.id ? (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
                      <div className="absolute right-2 top-11 z-20 w-40 overflow-hidden rounded-xl border border-ad-border bg-ad-panel py-1 text-left shadow-xl">
                        <button type="button" onClick={() => router.push(`/admin/forms/${f.id}`)} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">Edit</button>
                        <button type="button" onClick={() => act(() => duplicateForm(f.id), true)} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">Duplicate</button>
                        <button type="button" onClick={() => { if (window.confirm(`Delete "${f.name}"?`)) act(() => deleteForm(f.id)); }} className="block w-full px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10">Delete</button>
                      </div>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
            {!rows.length ? <tr><td colSpan={7} className="px-4 py-10 text-center text-ad-muted">No forms yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-ad-muted">Showing {rows.length} of {forms.length}</p>
    </div>
  );
}
