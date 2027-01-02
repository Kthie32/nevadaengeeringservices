"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveForm } from "@/server/actions/data";
import { Icon } from "@/components/shared/Icon";

type Field = { id: string; type: string; label: string; name: string; required?: boolean; width?: string; placeholder?: string; help?: string; options?: string[] };
type FormDef = { id: string; key: string; name: string; usedFor: string; active: boolean; updatedAt: string; fields: Field[]; submitLabel?: string; successMessage?: string; notifyEmail?: string; requireOneOf?: string[] };

const TYPES = [
  { type: "shortText", label: "Short text", icon: "quote" },
  { type: "email", label: "Email", icon: "mail" },
  { type: "phone", label: "Phone", icon: "phone" },
  { type: "longText", label: "Long text", icon: "quote" },
  { type: "number", label: "Number", icon: "quote" },
  { type: "budget", label: "Budget / amount", icon: "quote" },
  { type: "dropdown", label: "Dropdown", icon: "chevronDown" },
  { type: "chooseOne", label: "Choose one", icon: "check" },
  { type: "chooseSeveral", label: "Choose several", icon: "check" },
  { type: "tickBox", label: "Tick box", icon: "check" },
  { type: "file", label: "File upload", icon: "upload" },
];
const hasOptions = (t: string) => ["dropdown", "chooseOne", "chooseSeveral"].includes(t);
const slug = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 30) || "field";
const nid = () => Math.random().toString(36).slice(2, 8);

function FieldPreview({ f }: { f: Field }) {
  const base = "w-full rounded-lg border border-ad-border bg-ad-panel2 px-3 py-2 text-sm text-ad-muted";
  return (
    <div>
      <p className="mb-1 text-sm font-semibold text-ad-text">{f.label}{f.required ? <span className="text-red-400"> *</span> : null}</p>
      {f.type === "longText" ? <div className={`${base} h-20`} /> : hasOptions(f.type) ? (
        f.type === "dropdown" ? <div className={base}>Choose…</div> : (
          <div className="space-y-1">{(f.options ?? ["Option"]).slice(0, 3).map((o, i) => <p key={i} className="flex items-center gap-2 text-sm text-ad-muted"><span className={`inline-block h-3.5 w-3.5 ${f.type === "chooseSeveral" ? "rounded" : "rounded-full"} border border-ad-border`} /> {o}</p>)}</div>
        )
      ) : f.type === "tickBox" ? <p className="flex items-center gap-2 text-sm text-ad-muted"><span className="inline-block h-4 w-4 rounded border border-ad-border" /> {f.placeholder || "I agree"}</p>
      : f.type === "file" ? <div className={base}>Choose a file…</div>
      : <div className={base}>{f.placeholder || " "}</div>}
      {f.help ? <p className="mt-1 text-xs text-ad-muted">{f.help}</p> : null}
    </div>
  );
}

export function FormBuilder({ form, messageCount }: { form: FormDef; messageCount: number }) {
  const router = useRouter();
  const [name, setName] = useState(form.name);
  const [key, setKey] = useState(form.key);
  const [usedFor, setUsedFor] = useState(form.usedFor);
  const [active, setActive] = useState(form.active);
  const [fields, setFields] = useState<Field[]>(form.fields);
  const [submitLabel, setSubmitLabel] = useState(form.submitLabel ?? "Send");
  const [successMessage, setSuccessMessage] = useState(form.successMessage ?? "");
  const [notifyEmail, setNotifyEmail] = useState(form.notifyEmail ?? "");
  const [requireOneOf, setRequireOneOf] = useState<string[]>(form.requireOneOf ?? []);
  const [sel, setSel] = useState<string | null>(form.fields[0]?.id ?? null);
  const [tab, setTab] = useState<"field" | "settings">("field");
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, start] = useTransition();
  const dragFrom = useRef<number | null>(null);

  const snapshot = () => JSON.stringify({ name, key, usedFor, active, fields, submitLabel, successMessage, notifyEmail, requireOneOf });
  const [saved, setSaved] = useState(() => snapshot());
  const dirty = snapshot() !== saved;
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const selected = fields.find((f) => f.id === sel) ?? null;
  const patch = (id: string, p: Partial<Field>) => setFields((fs) => fs.map((f) => (f.id === id ? { ...f, ...p } : f)));
  const add = (type: string) => {
    const t = TYPES.find((x) => x.type === type)!;
    let name = slug(t.label);
    for (let i = 2; fields.some((f) => f.name === name); i++) name = `${slug(t.label)}_${i}`;
    const f: Field = { id: nid(), type, label: t.label, name, required: false, width: "full", ...(hasOptions(type) ? { options: ["Option 1", "Option 2"] } : {}) };
    setFields((fs) => [...fs, f]);
    setSel(f.id);
    setTab("field");
  };
  const move = (from: number, to: number) => { if (to < 0 || to >= fields.length) return; setFields((fs) => { const c = fs.slice(); const [m] = c.splice(from, 1); c.splice(to, 0, m); return c; }); };
  const remove = (id: string) => { setFields((fs) => fs.filter((f) => f.id !== id)); if (sel === id) setSel(null); };
  const duplicate = (id: string) => { const i = fields.findIndex((f) => f.id === id); if (i < 0) return; const c = { ...structuredClone(fields[i]), id: nid(), name: `${fields[i].name}_copy` }; setFields((fs) => [...fs.slice(0, i + 1), c, ...fs.slice(i + 1)]); setSel(c.id); };

  const persist = () => start(async () => {
    const res = await saveForm(form.id, snapshot());
    setStatus(res);
    if (res.ok) { setSaved(snapshot()); router.refresh(); }
  });

  return (
    <div className="-mx-4 -my-6 flex min-h-[calc(100vh-44px)] flex-col sm:-mx-6 lg:-mx-10 lg:-my-8">
      <div className="flex flex-wrap items-center gap-3 border-b border-ad-border bg-ad-sidebar px-4 py-2.5">
        <Link href="/admin/forms" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2 hover:text-white" aria-label="Back to forms"><Icon name="arrowRight" size={18} className="rotate-180" /></Link>
        <div className="min-w-0">
          <p className="truncate font-heading font-bold text-white">{name || "Untitled form"}</p>
          <p className="text-xs text-ad-muted">{messageCount} message{messageCount === 1 ? "" : "s"} · use it in the page builder with the “Form” block</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {dirty ? <span className="text-xs text-amber-300">unsaved</span> : null}
          <Link href="/admin/messages" className="inline-flex h-9 items-center gap-2 rounded-lg border border-ad-border px-4 text-sm font-semibold text-ad-text hover:bg-ad-panel2"><Icon name="mail" size={15} /> Messages</Link>
          <button type="button" disabled={saving || !dirty} onClick={persist} className="inline-flex h-9 items-center gap-2 rounded-lg bg-ad-quick px-4 text-sm font-bold text-ad-sidebar hover:brightness-105 disabled:opacity-50"><Icon name="check" size={16} /> {saving ? "Saving…" : "Save form"}</button>
        </div>
        {status ? <p className={`w-full text-xs ${status.ok ? "text-emerald-400" : "text-red-400"}`}>{status.message}</p> : null}
      </div>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[220px_1fr_320px]">
        {/* palette */}
        <aside className="border-b border-ad-border bg-ad-sidebar p-3 lg:border-b-0 lg:border-r">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-ad-muted">Click to add a field</p>
          <ul className="grid grid-cols-1 gap-1.5">
            {TYPES.map((t) => (
              <li key={t.type}>
                <button type="button" onClick={() => add(t.type)} className="flex w-full items-center gap-2 rounded-lg border border-ad-border bg-ad-panel px-3 py-2 text-left text-sm text-ad-text hover:border-ad-accent/40 hover:bg-ad-panel2">
                  <Icon name={t.icon} size={16} className="text-ad-accent" /> {t.label}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {/* preview */}
        <div className="min-w-0 overflow-y-auto bg-[#0D1424] p-4 lg:p-6">
          <div className="mx-auto max-w-2xl rounded-2xl border border-ad-border bg-ad-panel p-5">
            <p className="mb-4 text-sm text-ad-muted">Preview — click a field to edit it, drag to reorder.</p>
            {fields.length ? (
              <div className="grid grid-cols-2 gap-4">
                {fields.map((f, i) => {
                  const activeSel = sel === f.id;
                  return (
                    <div
                      key={f.id}
                      draggable
                      onDragStart={() => (dragFrom.current = i)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => { if (dragFrom.current !== null) move(dragFrom.current, i); dragFrom.current = null; }}
                      onClick={() => { setSel(f.id); setTab("field"); }}
                      className={`relative cursor-pointer rounded-xl p-3 ${f.width === "half" ? "col-span-2 sm:col-span-1" : "col-span-2"} ${activeSel ? "bg-ad-panel2 outline outline-2 outline-ad-bright" : "hover:bg-ad-panel2/50"}`}
                    >
                      {activeSel ? (
                        <div className="absolute right-2 top-2 flex gap-1 text-xs">
                          <button type="button" onClick={(e) => { e.stopPropagation(); duplicate(f.id); }} className="rounded bg-ad-sidebar px-1.5 py-0.5 text-ad-muted hover:text-white" title="Duplicate">Duplicate</button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); remove(f.id); }} className="rounded bg-ad-sidebar px-1.5 py-0.5 text-red-300 hover:bg-red-500/15" title="Remove">Remove</button>
                        </div>
                      ) : null}
                      <FieldPreview f={f} />
                    </div>
                  );
                })}
              </div>
            ) : <p className="py-10 text-center text-ad-muted">No fields yet. Add one from the left.</p>}
            <button type="button" className="mt-5 cursor-default rounded-lg bg-ad-quick px-5 py-2 text-sm font-bold text-ad-sidebar">Send message</button>
          </div>
        </div>

        {/* inspector */}
        <aside className="border-t border-ad-border bg-ad-sidebar lg:border-l lg:border-t-0">
          <div className="flex gap-1 p-2">
            <button type="button" onClick={() => setTab("field")} className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === "field" ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>Field</button>
            <button type="button" onClick={() => setTab("settings")} className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === "settings" ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>Form settings</button>
          </div>
          <div className="max-h-[70vh] overflow-y-auto p-4">
            {tab === "field" ? (
              selected ? (
                <div className="space-y-4">
                  <p className="text-sm font-semibold text-white">{TYPES.find((t) => t.type === selected.type)?.label}</p>
                  {([["label", "Label"], ["name", "Field name"], ["placeholder", "Placeholder"], ["help", "Help text"]] as const).map(([k, label]) => (
                    <label key={k} className="block text-sm font-semibold text-ad-text">{label}
                      <input value={(selected[k] as string) ?? ""} onChange={(e) => patch(selected.id, { [k]: k === "name" ? slug(e.target.value) : e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 font-normal text-ad-text focus:border-ad-accent focus:outline-none" />
                      {k === "name" ? <span className="mt-1 block text-xs font-normal text-ad-muted">Used in exports and emails. Letters, numbers and _.</span> : null}
                    </label>
                  ))}
                  {hasOptions(selected.type) ? (
                    <div>
                      <p className="text-sm font-semibold text-ad-text">Options</p>
                      <ul className="mt-1 space-y-1">
                        {(selected.options ?? []).map((o, i) => (
                          <li key={i} className="flex gap-2">
                            <input value={o} onChange={(e) => patch(selected.id, { options: (selected.options ?? []).map((x, j) => (j === i ? e.target.value : x)) })} className="h-9 w-full rounded-lg border border-ad-border bg-ad-panel px-2 text-sm text-ad-text focus:border-ad-accent focus:outline-none" />
                            <button type="button" onClick={() => patch(selected.id, { options: (selected.options ?? []).filter((_, j) => j !== i) })} className="px-2 text-ad-muted hover:text-red-300">✕</button>
                          </li>
                        ))}
                      </ul>
                      <button type="button" onClick={() => patch(selected.id, { options: [...(selected.options ?? []), `Option ${(selected.options?.length ?? 0) + 1}`] })} className="mt-2 text-sm font-semibold text-ad-accent hover:underline">+ Add option</button>
                    </div>
                  ) : null}
                  <label className="block text-sm font-semibold text-ad-text">Width
                    <select value={selected.width ?? "full"} onChange={(e) => patch(selected.id, { width: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 font-normal text-ad-text focus:border-ad-accent focus:outline-none">
                      <option value="full">Full width</option>
                      <option value="half">Half width</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold text-ad-text">
                    <input type="checkbox" checked={!!selected.required} onChange={(e) => patch(selected.id, { required: e.target.checked })} className="h-5 w-5 accent-ad-bright" /> Required
                  </label>
                </div>
              ) : <p className="text-sm text-ad-muted">Select a field in the preview to edit it, or add one from the left.</p>
            ) : (
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-ad-text">Form name
                  <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 font-normal text-ad-text focus:border-ad-accent focus:outline-none" />
                </label>
                <label className="block text-sm font-semibold text-ad-text">Key
                  <input value={key} onChange={(e) => setKey(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 font-mono text-sm font-normal text-ad-text focus:border-ad-accent focus:outline-none" />
                  <span className="mt-1 block text-xs font-normal text-ad-muted">Used by the page builder to place this form. Keep it stable.</span>
                </label>
                <label className="block text-sm font-semibold text-ad-text">Used for
                  <select value={usedFor} onChange={(e) => setUsedFor(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 font-normal text-ad-text focus:border-ad-accent focus:outline-none">
                    <option>General</option>
                    <option>Contact</option>
                    <option>Quote requests</option>
                  </select>
                  <span className="mt-1 block text-xs font-normal text-ad-muted">Where submissions go — Messages or the Quote-requests board.</span>
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold text-ad-text">
                  <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-5 w-5 accent-ad-bright" /> Active (accepting submissions)
                </label>
                <label className="block text-sm font-semibold text-ad-text">Button text
                  <input value={submitLabel} onChange={(e) => setSubmitLabel(e.target.value)} maxLength={40} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 font-normal text-ad-text focus:border-ad-accent focus:outline-none" />
                </label>
                <label className="block text-sm font-semibold text-ad-text">Message shown after sending
                  <textarea value={successMessage} onChange={(e) => setSuccessMessage(e.target.value)} rows={3} maxLength={400} placeholder="Thank you — we have received your message…" className="mt-1 w-full rounded-xl border border-ad-border bg-ad-panel px-3 py-2 font-normal text-ad-text focus:border-ad-accent focus:outline-none" />
                </label>
                <label className="block text-sm font-semibold text-ad-text">Send submissions to (email)
                  <input type="email" value={notifyEmail} onChange={(e) => setNotifyEmail(e.target.value)} placeholder="Leave empty for the main company email" className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel px-3 font-normal text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none" />
                </label>
                <fieldset className="rounded-xl border border-ad-border p-3">
                  <legend className="px-1 text-sm font-semibold text-ad-text">At least one of these must be filled</legend>
                  <p className="mb-2 text-xs text-ad-muted">E.g. tick Email and Phone so people can give either one.</p>
                  {fields.filter((x) => !["tickBox", "file", "chooseSeveral"].includes(x.type)).map((x) => (
                    <label key={x.id} className="flex items-center gap-2 text-sm text-ad-text">
                      <input type="checkbox" checked={requireOneOf.includes(x.name)} onChange={(e) => setRequireOneOf(e.target.checked ? [...requireOneOf, x.name] : requireOneOf.filter((n) => n !== x.name))} className="h-4 w-4 accent-ad-bright" /> {x.label}
                    </label>
                  ))}
                </fieldset>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
