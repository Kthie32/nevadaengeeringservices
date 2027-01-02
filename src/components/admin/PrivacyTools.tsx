"use client";

import { useState, useTransition } from "react";
import { erasePersonData, findPersonData } from "@/server/actions/people";
import { Icon } from "@/components/shared/Icon";

type Found = { messages: unknown[]; quotes: unknown[] };

export function PrivacyTools({ canManage }: { canManage: boolean }) {
  const [email, setEmail] = useState("");
  const [found, setFound] = useState<Found | null>(null);
  const [searched, setSearched] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, start] = useTransition();

  const find = () => start(async () => {
    const r = await findPersonData(email);
    setMsg(r.ok ? null : { ok: false, message: r.message ?? "Search failed." });
    if (r.ok && r.data) { setFound(r.data); setSearched(email.trim()); }
  });
  const erase = () => {
    if (!window.confirm(`Permanently erase all stored data for ${searched}? This can't be undone.`)) return;
    start(async () => { const r = await erasePersonData(searched); setMsg(r); if (r.ok) setFound(null); });
  };
  const exportData = () => {
    const blob = new Blob([JSON.stringify({ email: searched, ...found }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `data-${searched}.json`;
    a.click();
  };
  const total = (found?.messages.length ?? 0) + (found?.quotes.length ?? 0);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-heading text-3xl font-bold text-white">Privacy &amp; data</h1>
      <p className="mt-2 max-w-2xl text-ad-muted">Answer data requests, and see how long personal information is kept.</p>

      <div className="mt-6 rounded-2xl border border-ad-border bg-ad-panel p-6">
        <p className="font-heading text-lg font-bold text-white">Find a person&apos;s data</p>
        <p className="mt-1 text-sm text-ad-muted">Search by email to send someone a copy of their data, or erase it. Requests from the “Data request” form arrive in Messages.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && find()} placeholder="name@company.com" className="h-11 min-w-0 flex-1 basis-64 rounded-lg border border-ad-border bg-ad-panel2 px-4 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none" />
          <button type="button" disabled={busy} onClick={find} className="inline-flex h-11 items-center gap-2 rounded-lg bg-ad-quick px-5 text-sm font-bold text-ad-sidebar hover:brightness-105 disabled:opacity-60"><Icon name="layers" size={16} /> {busy ? "Searching…" : "Find data"}</button>
        </div>
        {msg ? <p className={`mt-3 text-sm ${msg.ok ? "text-emerald-400" : "text-red-400"}`} role="status">{msg.message}</p> : null}

        {found ? (
          <div className="mt-5 rounded-xl border border-ad-border bg-ad-panel2 p-4">
            <p className="text-sm text-ad-text"><strong className="text-white">{total}</strong> record{total === 1 ? "" : "s"} for <strong className="text-white">{searched}</strong> — {found.messages.length} message{found.messages.length === 1 ? "" : "s"}, {found.quotes.length} quote request{found.quotes.length === 1 ? "" : "s"}.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" disabled={!total} onClick={exportData} className="inline-flex h-10 items-center gap-2 rounded-lg bg-ad-bright px-4 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50"><Icon name="download" size={16} /> Export a copy</button>
              {canManage ? <button type="button" disabled={!total} onClick={erase} className="inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-red-300 ring-1 ring-red-500/30 hover:bg-red-500/10 disabled:opacity-50">Erase all data</button> : null}
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-ad-border bg-ad-panel p-6">
          <p className="font-heading text-lg font-bold text-white">How long data is kept</p>
          <p className="mt-1 text-sm text-ad-muted">These are the periods shown in the website&apos;s privacy notice.</p>
          <dl className="mt-4 space-y-3 text-sm">
            <div><dt className="font-semibold text-white">Messages sent through our forms</dt><dd className="text-ad-muted">24 months</dd></div>
            <div><dt className="font-semibold text-white">Quote requests</dt><dd className="text-ad-muted">36 months after the request is closed, then name and contact details are removed</dd></div>
            <div><dt className="font-semibold text-white">Messages identified as spam</dt><dd className="text-ad-muted">30 days</dd></div>
          </dl>
          <p className="mt-4 text-xs text-ad-muted">Automatic clean-up runs when the site is hosted on a server with scheduled tasks or a database. Each run is noted in the Activity log.</p>
        </div>
        <div className="rounded-2xl border border-ad-border bg-ad-panel p-6">
          <p className="font-heading text-lg font-bold text-white">Cookie &amp; analytics</p>
          <p className="mt-1 text-sm text-ad-muted">The website currently uses no tracking cookies, so no consent banner is needed. If analytics are added later, consent tracking will appear here.</p>
          <div className="mt-4 flex gap-6">
            <div><p className="font-heading text-2xl font-bold text-white">0</p><p className="text-xs text-ad-muted">Tracking cookies</p></div>
            <div><p className="font-heading text-2xl font-bold text-white">None</p><p className="text-xs text-ad-muted">Third-party analytics</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}
