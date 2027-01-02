"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { addRedirect, deleteRedirect, updateRedirect } from "@/server/actions/data";
import { Icon } from "@/components/shared/Icon";

type Redirect = { id: string; from: string; to: string; type: "permanent" | "temporary"; active: boolean; hits: number };
type Draft = { from: string; to: string; type: "permanent" | "temporary" };

export function RedirectsManager({ redirects }: { redirects: Redirect[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<"redirects" | "missing">("redirects");
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null); // id, or "new"
  const [draft, setDraft] = useState<Draft>({ from: "", to: "", type: "permanent" });
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, start] = useTransition();

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return redirects.filter((r) => !q || r.from.toLowerCase().includes(q) || r.to.toLowerCase().includes(q));
  }, [redirects, query]);

  const run = (fn: () => Promise<{ ok: boolean; message: string }>, close = true) =>
    start(async () => {
      const res = await fn();
      setMsg(res);
      if (res.ok) {
        setMenu(null);
        if (close) setEditing(null);
        router.refresh();
      }
    });

  const openNew = () => { setDraft({ from: "", to: "", type: "permanent" }); setEditing("new"); setMenu(null); };
  const openEdit = (r: Redirect) => { setDraft({ from: r.from, to: r.to, type: r.type }); setEditing(r.id); setMenu(null); };
  const submit = () => run(() => (editing === "new" ? addRedirect(draft.from, draft.to, draft.type) : updateRedirect(editing!, draft)));

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Redirects</h1>
          <p className="mt-2 max-w-2xl text-ad-muted">Send old or mistyped addresses to the right page, so links and search rankings keep working.</p>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-ad-border bg-ad-panel p-1">
          <button type="button" onClick={() => setTab("redirects")} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === "redirects" ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>Redirects</button>
          <button type="button" onClick={() => setTab("missing")} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === "missing" ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>Missing pages</button>
        </div>
      </div>

      {tab === "missing" ? (
        <div className="mt-6 rounded-2xl border border-ad-border bg-ad-panel p-8 text-center text-ad-muted">
          No missing pages recorded yet. When visitors hit a page that doesn&apos;t exist, it will appear here so you can add a redirect in one click.
          <span className="mt-2 block text-xs">(404 logging needs runtime storage — available once the inboxes run on a server with storage or a database.)</span>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label className="relative min-w-0 flex-1 basis-56">
              <span className="sr-only">Search redirects</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" className="h-10 w-full rounded-lg border border-ad-border bg-ad-panel px-4 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none" />
            </label>
            <button type="button" onClick={openNew} className="inline-flex h-10 items-center gap-2 rounded-lg bg-ad-quick px-4 text-sm font-bold text-ad-sidebar hover:brightness-105">
              <Icon name="plus" size={16} /> Add redirect
            </button>
          </div>

          {editing ? (
            <div className="mt-4 rounded-2xl border border-ad-accent/40 bg-ad-panel p-4">
              <p className="mb-3 text-sm font-semibold text-white">{editing === "new" ? "New redirect" : "Edit redirect"}</p>
              <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                <label className="text-xs font-semibold text-ad-muted">From
                  <input value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} placeholder="/old-page" className="mt-1 h-10 w-full rounded-lg border border-ad-border bg-ad-panel2 px-3 font-mono text-sm text-ad-text focus:border-ad-accent focus:outline-none" />
                </label>
                <label className="text-xs font-semibold text-ad-muted">To
                  <input value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} placeholder="/new-page" className="mt-1 h-10 w-full rounded-lg border border-ad-border bg-ad-panel2 px-3 font-mono text-sm text-ad-text focus:border-ad-accent focus:outline-none" />
                </label>
                <label className="text-xs font-semibold text-ad-muted">Type
                  <select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as Draft["type"] })} className="mt-1 h-10 w-full rounded-lg border border-ad-border bg-ad-panel2 px-3 text-sm text-ad-text focus:border-ad-accent focus:outline-none">
                    <option value="permanent">Permanent</option>
                    <option value="temporary">Temporary</option>
                  </select>
                </label>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button type="button" disabled={busy} onClick={submit} className="h-9 rounded-lg bg-ad-bright px-4 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50">{busy ? "Saving…" : "Save"}</button>
                <button type="button" onClick={() => { setEditing(null); setMsg(null); }} className="h-9 rounded-lg px-4 text-sm font-semibold text-ad-muted ring-1 ring-ad-border hover:bg-ad-panel2">Cancel</button>
              </div>
            </div>
          ) : null}

          {msg ? <p className={`mt-3 text-sm ${msg.ok ? "text-emerald-400" : "text-red-400"}`} role="status">{msg.message}</p> : null}

          <div className="mt-4 overflow-hidden rounded-2xl border border-ad-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-ad-panel text-xs uppercase tracking-wide text-ad-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">From</th>
                  <th className="px-4 py-3 font-semibold">To</th>
                  <th className="px-4 py-3 font-semibold">Type</th>
                  <th className="px-4 py-3 text-right font-semibold">Used</th>
                  <th className="px-4 py-3 font-semibold">Active</th>
                  <th className="px-2 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-ad-border bg-ad-panel/50">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-ad-panel2/40">
                    <td className="px-4 py-3 font-mono text-ad-text">{r.from}</td>
                    <td className="px-4 py-3 font-mono text-ad-muted"><span className="text-ad-accent">→</span> {r.to}</td>
                    <td className="px-4 py-3"><span className="rounded-full bg-ad-panel2 px-2.5 py-1 text-xs font-semibold text-ad-muted ring-1 ring-ad-border">{r.type === "permanent" ? "Permanent" : "Temporary"}</span></td>
                    <td className="px-4 py-3 text-right text-ad-muted">{r.hits}</td>
                    <td className="px-4 py-3">
                      <button type="button" disabled={busy} onClick={() => run(() => updateRedirect(r.id, { active: !r.active }), false)} className={`inline-flex items-center gap-1.5 text-xs font-semibold ${r.active ? "text-emerald-300" : "text-ad-muted"}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${r.active ? "bg-emerald-400" : "bg-ad-muted"}`} /> {r.active ? "On" : "Off"}
                      </button>
                    </td>
                    <td className="relative px-2 py-3 text-right">
                      <button type="button" aria-label="Actions" onClick={() => setMenu(menu === r.id ? null : r.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2 hover:text-white">⋯</button>
                      {menu === r.id ? (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
                          <div className="absolute right-2 top-11 z-20 w-40 overflow-hidden rounded-xl border border-ad-border bg-ad-panel py-1 text-left shadow-xl">
                            <button type="button" onClick={() => openEdit(r)} className="block w-full px-3 py-2 text-sm text-ad-text hover:bg-ad-panel2">Edit</button>
                            <button type="button" onClick={() => run(() => updateRedirect(r.id, { active: !r.active }))} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">{r.active ? "Turn off" : "Turn on"}</button>
                            <button type="button" onClick={() => { if (window.confirm(`Delete redirect from ${r.from}?`)) run(() => deleteRedirect(r.id)); }} className="block w-full px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10">Delete</button>
                          </div>
                        </>
                      ) : null}
                    </td>
                  </tr>
                ))}
                {!rows.length ? <tr><td colSpan={6} className="px-4 py-10 text-center text-ad-muted">{redirects.length ? "No redirects match." : "No redirects yet. Click “Add redirect”."}</td></tr> : null}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
