import { connectionStatus, type Check } from "@/server/status";

const DOT: Record<Check["state"], string> = { ok: "bg-emerald-400", warn: "bg-amber-400", off: "bg-slate-500" };
const LABEL: Record<Check["state"], string> = { ok: "Working", warn: "Needs attention", off: "Off" };

/** Dashboard panel: which Firebase project, storage and email the website is connected to (no secrets). */
export async function ConnectionsPanel() {
  const checks = await connectionStatus();
  return (
    <section className="mt-6 rounded-2xl border border-ad-border bg-ad-panel p-6" aria-labelledby="connections-heading">
      <h2 id="connections-heading" className="font-heading text-lg font-bold text-white">
        Connections
      </h2>
      <p className="mt-1 text-sm text-ad-muted">What this website is connected to, checked just now. Only people who can view settings see this.</p>
      <dl className="mt-5 divide-y divide-ad-border">
        {checks.map((c) => (
          <div key={c.label} className="grid gap-1 py-3 sm:grid-cols-[13rem_1fr] sm:gap-4">
            <dt className="flex items-center gap-2 text-sm font-semibold text-ad-text">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[c.state]}`} aria-hidden="true" />
              {c.label}
              <span className="sr-only">({LABEL[c.state]})</span>
            </dt>
            <dd className="min-w-0 text-sm">
              {c.href ? (
                <a href={c.href} target="_blank" rel="noreferrer" className="break-all font-mono text-ad-accent hover:underline">
                  {c.value} ↗
                </a>
              ) : (
                <span className="break-all font-mono text-ad-text">{c.value}</span>
              )}
              {c.note ? <p className="mt-0.5 text-ad-muted">{c.note}</p> : null}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ConnectionsPanelLoading() {
  return (
    <section className="mt-6 rounded-2xl border border-ad-border bg-ad-panel p-6" aria-busy="true">
      <h2 className="font-heading text-lg font-bold text-white">Connections</h2>
      <p className="mt-1 text-sm text-ad-muted">Checking Firebase, storage and email…</p>
    </section>
  );
}
