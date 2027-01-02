"use client";

import { useEffect, useState, useTransition } from "react";
import { datasetHistory, restoreDataset } from "@/server/actions/cms";
import { Icon } from "@/components/shared/Icon";

/** Version history of one content section (every save is kept in Firebase). Restoring publishes it. */
export function VersionHistory({ name, onClose }: { name: string; onClose: () => void }) {
  const [list, setList] = useState<{ id: string; savedAt: string; savedBy: string; note: string; size: number }[] | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, start] = useTransition();
  useEffect(() => {
    start(async () => {
      const r = await datasetHistory(name);
      setList(r.versions);
      if (!r.ok) setMsg({ ok: false, message: r.message ?? "Could not load history." });
    });
  }, [name]);
  return (
    <div role="dialog" aria-modal="true" aria-label="Version history" className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 sm:p-10" onClick={onClose}>
      <div className="w-full max-w-2xl rounded-2xl border border-ad-border bg-ad-bg p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-xl font-bold text-white">Version history</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ad-text hover:bg-ad-panel2">
            <Icon name="close" size={18} />
          </button>
        </div>
        <p className="mt-1 text-sm text-ad-muted">The last 40 saves are kept. Restoring a version publishes it straight away (and is itself saved, so it can be undone the same way).</p>
        {msg ? <p className={`mt-3 text-sm ${msg.ok ? "text-emerald-400" : "text-red-400"}`}>{msg.message}</p> : null}
        <ul className="mt-4 divide-y divide-ad-border rounded-xl border border-ad-border">
          {list === null ? <li className="p-4 text-sm text-ad-muted">Loading…</li> : null}
          {list?.length === 0 ? <li className="p-4 text-sm text-ad-muted">No versions yet.</li> : null}
          {list?.map((v, i) => (
            <li key={v.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ad-text">
                  {new Date(v.savedAt).toLocaleString()} {i === 0 ? <span className="ml-1 rounded bg-emerald-500/15 px-1.5 text-[11px] text-emerald-300">current</span> : null}
                </p>
                <p className="truncate text-xs text-ad-muted">
                  {v.note} · {v.savedBy} · {(v.size / 1024).toFixed(1)} KB
                </p>
              </div>
              {i > 0 ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    confirm(`Restore and publish the version from ${new Date(v.savedAt).toLocaleString()}?`) &&
                    start(async () => {
                      const r = await restoreDataset(name, v.id);
                      setMsg(r);
                      if (r.ok) window.location.reload();
                    })
                  }
                  className="rounded-lg border border-ad-border px-3 py-1.5 text-xs font-semibold text-ad-text hover:bg-ad-panel2 disabled:opacity-40"
                >
                  Restore
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
