"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { deleteMessages, setMessageStatus } from "@/app/admin/data-actions";
import { Icon } from "@/components/Icon";

type Message = { id: string; formKey: string; name: string; email: string; phone?: string; subject?: string; message: string; status: string; createdAt: string };
type Tab = "all" | "new" | "inbox" | "archived" | "spam";

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function MessagesInbox({ messages, formNames, storageReadonly }: { messages: Message[]; formNames: Record<string, string>; storageReadonly: boolean }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<Message | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, start] = useTransition();

  const counts = {
    all: messages.length,
    new: messages.filter((m) => m.status === "new").length,
    inbox: messages.filter((m) => m.status === "new" || m.status === "read").length,
    archived: messages.filter((m) => m.status === "archived").length,
    spam: messages.filter((m) => m.status === "spam").length,
  };
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages.filter((m) => {
      const inTab = tab === "all" ? true : tab === "inbox" ? m.status === "new" || m.status === "read" : tab === "new" ? m.status === "new" : m.status === tab;
      return inTab && (!q || `${m.name} ${m.email} ${m.message} ${m.subject ?? ""}`.toLowerCase().includes(q));
    });
  }, [messages, tab, query]);

  const run = (fn: () => Promise<{ ok: boolean; message: string }>) =>
    start(async () => {
      const res = await fn();
      setMsg(res.message);
      if (res.ok) { setMenu(null); setPicked(new Set()); router.refresh(); }
    });
  const toggle = (id: string) => setPicked((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const exportCsv = () => {
    const head = ["Name", "Email", "Phone", "Form", "Subject", "Message", "Status", "Received"];
    const esc = (s: string) => `"${String(s ?? "").replace(/"/g, '""')}"`;
    const body = rows.map((m) => [m.name, m.email, m.phone ?? "", formNames[m.formKey] ?? m.formKey, m.subject ?? "", m.message, m.status, fmt(m.createdAt)].map(esc).join(","));
    const blob = new Blob([[head.join(","), ...body].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "messages.csv";
    a.click();
  };

  const tabBtn = (id: Tab, label: string, n: number) => (
    <button type="button" onClick={() => setTab(id)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === id ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>
      {label}<span className="ml-1.5 rounded-full bg-ad-panel2 px-1.5 text-xs text-ad-muted">{n}</span>
    </button>
  );

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Messages</h1>
          <p className="mt-2 max-w-2xl text-ad-muted">Everything sent through the website&apos;s forms. New messages from the Contact form arrive here.</p>
        </div>
        <Link href="/admin/forms" className="inline-flex h-10 items-center gap-2 rounded-lg border border-ad-border bg-ad-panel px-4 text-sm font-semibold text-ad-text hover:bg-ad-panel2">
          <Icon name="layers" size={16} /> Manage forms
        </Link>
      </div>

      {storageReadonly ? (
        <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
          This server can&apos;t store submissions (read-only disk). Form messages are emailed but won&apos;t be listed here until a database is connected.
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl border border-ad-border bg-ad-panel p-1">
        {tabBtn("all", "All", counts.all)}
        {tabBtn("new", "Unread", counts.new)}
        {tabBtn("inbox", "Inbox", counts.inbox)}
        {tabBtn("archived", "Archived", counts.archived)}
        {tabBtn("spam", "Spam", counts.spam)}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-56">
          <span className="sr-only">Search messages</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email or text…" className="h-10 w-full rounded-lg border border-ad-border bg-ad-panel px-4 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none" />
        </label>
        <button type="button" onClick={exportCsv} className="inline-flex h-10 items-center gap-2 rounded-lg border border-ad-border bg-ad-panel px-4 text-sm font-semibold text-ad-text hover:bg-ad-panel2"><Icon name="download" size={16} /> Export</button>
      </div>

      {picked.size ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-ad-accent/40 bg-ad-panel p-2 text-sm">
          <span className="px-2 text-ad-text">{picked.size} selected</span>
          <button type="button" onClick={() => run(() => setMessageStatus([...picked], "read"))} className="rounded-lg px-3 py-1.5 font-semibold text-ad-text hover:bg-ad-panel2">Mark read</button>
          <button type="button" onClick={() => run(() => setMessageStatus([...picked], "archived"))} className="rounded-lg px-3 py-1.5 font-semibold text-ad-text hover:bg-ad-panel2">Archive</button>
          <button type="button" onClick={() => run(() => setMessageStatus([...picked], "spam"))} className="rounded-lg px-3 py-1.5 font-semibold text-ad-text hover:bg-ad-panel2">Spam</button>
          <button type="button" onClick={() => { if (window.confirm(`Delete ${picked.size} message(s)?`)) run(() => deleteMessages([...picked])); }} className="rounded-lg px-3 py-1.5 font-semibold text-red-300 hover:bg-red-500/10">Delete</button>
        </div>
      ) : null}
      {msg ? <p className="mt-2 text-sm text-ad-muted" role="status">{msg}</p> : null}

      <div className="mt-4 overflow-hidden rounded-2xl border border-ad-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-ad-panel text-xs uppercase tracking-wide text-ad-muted">
            <tr>
              <th className="w-10 px-3 py-3"><input type="checkbox" aria-label="Select all" checked={rows.length > 0 && rows.every((r) => picked.has(r.id))} onChange={(e) => setPicked(e.target.checked ? new Set(rows.map((r) => r.id)) : new Set())} className="accent-ad-bright" /></th>
              <th className="px-3 py-3 font-semibold">From</th>
              <th className="hidden px-3 py-3 font-semibold md:table-cell">Message</th>
              <th className="px-3 py-3 font-semibold">Form</th>
              <th className="px-3 py-3 font-semibold">Status</th>
              <th className="px-3 py-3 font-semibold">Received</th>
              <th className="px-2 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-ad-border bg-ad-panel/50">
            {rows.map((m) => (
              <tr key={m.id} className={`hover:bg-ad-panel2/40 ${m.status === "new" ? "font-semibold" : ""}`}>
                <td className="px-3 py-3"><input type="checkbox" aria-label={`Select ${m.name}`} checked={picked.has(m.id)} onChange={() => toggle(m.id)} className="accent-ad-bright" /></td>
                <td className="px-3 py-3">
                  <button type="button" onClick={() => { setOpen(m); if (m.status === "new") run(() => setMessageStatus([m.id], "read")); }} className="text-left">
                    <span className="block text-white">{m.name}</span>
                    <span className="block text-xs font-normal text-ad-muted">{m.email}</span>
                  </button>
                </td>
                <td className="hidden max-w-xs truncate px-3 py-3 font-normal text-ad-muted md:table-cell">{m.subject ? `${m.subject}: ` : ""}{m.message}</td>
                <td className="px-3 py-3"><span className="rounded-md bg-ad-panel2 px-2 py-0.5 text-xs font-semibold text-ad-text ring-1 ring-ad-border">{formNames[m.formKey] ?? m.formKey}</span></td>
                <td className="px-3 py-3 font-normal">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${m.status === "new" ? "text-ad-accent" : m.status === "spam" ? "text-red-300" : m.status === "archived" ? "text-ad-muted" : "text-emerald-300"}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" /> {m.status === "new" ? "Unread" : m.status === "read" ? "Read" : m.status[0].toUpperCase() + m.status.slice(1)}
                  </span>
                </td>
                <td className="px-3 py-3 font-normal text-ad-muted">{fmt(m.createdAt)}</td>
                <td className="relative px-2 py-3 text-right font-normal">
                  <button type="button" aria-label="Actions" onClick={() => setMenu(menu === m.id ? null : m.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2 hover:text-white">⋯</button>
                  {menu === m.id ? (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
                      <div className="absolute right-2 top-11 z-20 w-40 overflow-hidden rounded-xl border border-ad-border bg-ad-panel py-1 text-left shadow-xl">
                        <button type="button" onClick={() => { setOpen(m); setMenu(null); }} className="block w-full px-3 py-2 text-sm text-ad-text hover:bg-ad-panel2">Open</button>
                        <button type="button" onClick={() => run(() => setMessageStatus([m.id], m.status === "new" ? "read" : "new"))} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">Mark {m.status === "new" ? "read" : "unread"}</button>
                        <button type="button" onClick={() => run(() => setMessageStatus([m.id], "archived"))} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">Archive</button>
                        <button type="button" onClick={() => run(() => setMessageStatus([m.id], "spam"))} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">Mark spam</button>
                        <button type="button" onClick={() => { if (window.confirm("Delete this message?")) run(() => deleteMessages([m.id])); }} className="block w-full px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10">Delete</button>
                      </div>
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
            {!rows.length ? <tr><td colSpan={7} className="px-4 py-10 text-center text-ad-muted">{messages.length ? "No messages here." : "No messages yet. They arrive when someone uses the website's Contact form."}</td></tr> : null}
          </tbody>
        </table>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:p-10" onClick={() => setOpen(null)}>
          <div className="w-full max-w-lg rounded-2xl border border-ad-border bg-ad-panel p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-heading text-xl font-bold text-white">{open.name}</h2>
                <p className="text-sm text-ad-muted">{open.email}{open.phone ? ` · ${open.phone}` : ""}</p>
              </div>
              <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2"><Icon name="close" size={18} /></button>
            </div>
            <p className="mt-1 text-xs text-ad-muted">{formNames[open.formKey] ?? open.formKey} · {fmt(open.createdAt)}</p>
            {open.subject ? <p className="mt-4 text-sm font-semibold text-white">{open.subject}</p> : null}
            <p className="mt-2 whitespace-pre-wrap text-sm text-ad-text">{open.message}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {open.email ? <a href={`mailto:${open.email}`} className="inline-flex h-10 items-center gap-2 rounded-lg bg-ad-bright px-4 text-sm font-semibold text-white hover:brightness-110"><Icon name="mail" size={16} /> Reply by email</a> : null}
              {open.phone ? <a href={`tel:${open.phone}`} className="inline-flex h-10 items-center gap-2 rounded-lg border border-ad-border px-4 text-sm font-semibold text-ad-text hover:bg-ad-panel2"><Icon name="phone" size={16} /> Call</a> : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
