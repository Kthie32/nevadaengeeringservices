"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { addQuote, deleteQuote, setQuoteStatus } from "@/server/actions/data";
import { Icon } from "@/components/shared/Icon";

type Quote = { id: string; ref: string; name: string; org?: string; location?: string; service?: string; message: string; status: string; items?: number; createdAt: string; updatedAt: string };

const COLUMNS = [
  { key: "new", label: "New", dot: "bg-sky-400" },
  { key: "contacted", label: "Contacted", dot: "bg-amber-400" },
  { key: "quote_sent", label: "Quote sent", dot: "bg-purple-400" },
  { key: "won", label: "Won", dot: "bg-emerald-400" },
  { key: "lost", label: "Lost", dot: "bg-red-400" },
];
const ago = (iso: string) => {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days <= 0) return "today";
  if (days < 30) return `${days}d`;
  return `${Math.floor(days / 30)}mo`;
};

export function QuoteBoard({ quotes, storageReadonly }: { quotes: Quote[]; storageReadonly: boolean }) {
  const router = useRouter();
  const [view, setView] = useState<"board" | "table">("board");
  const [menu, setMenu] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ name: "", org: "", location: "", message: "" });
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, start] = useTransition();
  const dragId = useRef<string | null>(null);

  const run = (fn: () => Promise<{ ok: boolean; message: string }>) =>
    start(async () => {
      const res = await fn();
      setMsg(res.message);
      if (res.ok) { setMenu(null); setAdding(false); router.refresh(); }
    });

  const exportCsv = () => {
    const head = ["Ref", "Name", "Organisation", "Location", "Service", "Message", "Status", "Created"];
    const esc = (s: string) => `"${String(s ?? "").replace(/"/g, '""')}"`;
    const body = quotes.map((q) => [q.ref, q.name, q.org ?? "", q.location ?? "", q.service ?? "", q.message, q.status, new Date(q.createdAt).toLocaleDateString("en-GB")].map(esc).join(","));
    const blob = new Blob([[head.join(","), ...body].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "quote-requests.csv";
    a.click();
  };

  const card = (q: Quote) => (
    <div
      key={q.id}
      draggable
      onDragStart={() => (dragId.current = q.id)}
      className="group relative cursor-grab rounded-xl border border-ad-border bg-ad-panel p-3 active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold text-white">{q.name}</p>
          {q.org ? <p className="truncate text-xs text-ad-muted">{q.org}</p> : null}
        </div>
        <div className="relative">
          <button type="button" aria-label="Actions" onClick={() => setMenu(menu === q.id ? null : q.id)} className="inline-flex h-7 w-7 items-center justify-center rounded text-ad-muted opacity-0 hover:bg-ad-panel2 hover:text-white group-hover:opacity-100">⋯</button>
          {menu === q.id ? (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
              <div className="absolute right-0 top-8 z-20 w-40 overflow-hidden rounded-xl border border-ad-border bg-ad-panel py-1 text-left shadow-xl">
                {COLUMNS.filter((c) => c.key !== q.status).map((c) => (
                  <button key={c.key} type="button" onClick={() => run(() => setQuoteStatus(q.id, c.key))} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">Move to {c.label}</button>
                ))}
                <button type="button" onClick={() => { if (window.confirm("Delete this request?")) run(() => deleteQuote(q.id)); }} className="block w-full px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10">Delete</button>
              </div>
            </>
          ) : null}
        </div>
      </div>
      {q.message ? <p className="mt-2 line-clamp-3 text-sm text-ad-muted">{q.message}</p> : null}
      <div className="mt-3 flex items-center gap-2 text-xs text-ad-muted">
        <span className="font-mono">{q.ref}</span>
        {q.items ? <span className="rounded bg-ad-panel2 px-1.5 py-0.5">{q.items} items</span> : null}
        <span className="ml-auto">{ago(q.createdAt)}</span>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1400px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Quote requests</h1>
          <p className="mt-2 max-w-2xl text-ad-muted">From the website&apos;s quote form, plus phone-call enquiries you add yourself. Drag a card to move it along.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-ad-border bg-ad-panel p-1">
            <button type="button" onClick={() => setView("board")} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${view === "board" ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>Board</button>
            <button type="button" onClick={() => setView("table")} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${view === "table" ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>Table</button>
          </div>
          <button type="button" onClick={exportCsv} className="inline-flex h-10 items-center gap-2 rounded-lg border border-ad-border bg-ad-panel px-4 text-sm font-semibold text-ad-text hover:bg-ad-panel2"><Icon name="download" size={16} /> Export</button>
          <button type="button" onClick={() => setAdding(true)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-ad-quick px-4 text-sm font-bold text-ad-sidebar hover:brightness-105"><Icon name="plus" size={16} /> Add request</button>
        </div>
      </div>

      {storageReadonly ? (
        <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
          This server can&apos;t store submissions (read-only disk). Quote requests are emailed but won&apos;t be listed here until a database is connected.
        </p>
      ) : null}
      {msg ? <p className="mt-3 text-sm text-ad-muted" role="status">{msg}</p> : null}

      {view === "board" ? (
        <div className="mt-6 flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((c) => {
            const items = quotes.filter((q) => q.status === c.key);
            return (
              <div
                key={c.key}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => { if (dragId.current) run(() => setQuoteStatus(dragId.current!, c.key)); dragId.current = null; }}
                className="flex w-72 shrink-0 flex-col rounded-2xl border border-ad-border bg-ad-sidebar/60 p-3"
              >
                <div className="flex items-center gap-2 px-1 pb-3">
                  <span className={`h-2 w-2 rounded-full ${c.dot}`} />
                  <span className="font-semibold text-white">{c.label}</span>
                  <span className="ml-auto rounded-full bg-ad-panel2 px-2 text-xs text-ad-muted">{items.length}</span>
                </div>
                <div className="flex min-h-[120px] flex-col gap-2">
                  {items.length ? items.map(card) : <p className="rounded-xl border border-dashed border-ad-border py-8 text-center text-xs text-ad-muted">Drop here</p>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-ad-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-ad-panel text-xs uppercase tracking-wide text-ad-muted">
              <tr><th className="px-4 py-3">Ref</th><th className="px-4 py-3">Name</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Created</th><th className="px-2 py-3" /></tr>
            </thead>
            <tbody className="divide-y divide-ad-border bg-ad-panel/50">
              {quotes.map((q) => (
                <tr key={q.id} className="hover:bg-ad-panel2/40">
                  <td className="px-4 py-3 font-mono text-ad-muted">{q.ref}</td>
                  <td className="px-4 py-3 text-white">{q.name}{q.org ? <span className="block text-xs font-normal text-ad-muted">{q.org}</span> : null}</td>
                  <td className="px-4 py-3 text-ad-muted">{q.location ?? "—"}</td>
                  <td className="px-4 py-3"><span className="rounded-full bg-ad-panel2 px-2.5 py-1 text-xs font-semibold text-ad-text ring-1 ring-ad-border">{COLUMNS.find((c) => c.key === q.status)?.label ?? q.status}</span></td>
                  <td className="px-4 py-3 text-ad-muted">{new Date(q.createdAt).toLocaleDateString("en-GB")}</td>
                  <td className="relative px-2 py-3 text-right">
                    <button type="button" aria-label="Actions" onClick={() => setMenu(menu === q.id ? null : q.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2 hover:text-white">⋯</button>
                    {menu === q.id ? (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
                        <div className="absolute right-2 top-11 z-20 w-40 overflow-hidden rounded-xl border border-ad-border bg-ad-panel py-1 text-left shadow-xl">
                          {COLUMNS.filter((c) => c.key !== q.status).map((c) => <button key={c.key} type="button" onClick={() => run(() => setQuoteStatus(q.id, c.key))} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">Move to {c.label}</button>)}
                          <button type="button" onClick={() => { if (window.confirm("Delete this request?")) run(() => deleteQuote(q.id)); }} className="block w-full px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10">Delete</button>
                        </div>
                      </>
                    ) : null}
                  </td>
                </tr>
              ))}
              {!quotes.length ? <tr><td colSpan={6} className="px-4 py-10 text-center text-ad-muted">No quote requests yet.</td></tr> : null}
            </tbody>
          </table>
        </div>
      )}

      {adding ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:p-10" onClick={() => setAdding(false)}>
          <div className="w-full max-w-md rounded-2xl border border-ad-border bg-ad-panel p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-heading text-xl font-bold text-white">Add a quote request</h2>
            <p className="mt-1 text-sm text-ad-muted">For enquiries that came by phone or in person.</p>
            <div className="mt-4 space-y-3">
              {([["name", "Name *"], ["org", "Organisation"], ["location", "Location"]] as const).map(([k, label]) => (
                <label key={k} className="block text-sm font-semibold text-ad-text">{label}
                  <input value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel2 px-3 font-normal text-ad-text focus:border-ad-accent focus:outline-none" />
                </label>
              ))}
              <label className="block text-sm font-semibold text-ad-text">What they need
                <textarea value={draft.message} onChange={(e) => setDraft({ ...draft, message: e.target.value })} rows={3} className="mt-1 w-full rounded-xl border border-ad-border bg-ad-panel2 px-3 py-2 font-normal text-ad-text focus:border-ad-accent focus:outline-none" />
              </label>
            </div>
            <div className="mt-5 flex gap-2">
              <button type="button" disabled={busy} onClick={() => run(() => addQuote(draft))} className="h-10 rounded-lg bg-ad-bright px-5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50">{busy ? "Adding…" : "Add request"}</button>
              <button type="button" onClick={() => setAdding(false)} className="h-10 rounded-lg px-4 text-sm font-semibold text-ad-muted ring-1 ring-ad-border hover:bg-ad-panel2">Cancel</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
