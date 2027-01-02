"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createRole, deleteRole, updateRole } from "@/server/actions/people";
import { Icon } from "@/components/shared/Icon";
import { PERMISSION_COUNT, SECTIONS } from "@/lib/admin/rbac";

type Card = { id: string; name: string; description: string; builtIn: boolean; permissions: string[]; perms: number; people: number };
type Editor = { id?: string; name: string; description: string; permissions: Set<string>; builtIn: boolean };

export function RolesManager({ roles, canManage }: { roles: Card[]; canManage: boolean }) {
  const router = useRouter();
  const [edit, setEdit] = useState<Editor | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, start] = useTransition();

  const openNew = () => setEdit({ name: "", description: "", permissions: new Set(), builtIn: false });
  const openCard = (c: Card) => setEdit({ id: c.id, name: c.name, description: c.description, permissions: new Set(c.permissions.includes("*") ? SECTIONS.flatMap((s) => [`${s.key}.view`, `${s.key}.manage`]) : c.permissions), builtIn: c.builtIn });

  const save = () => {
    if (!edit) return;
    const perms = [...edit.permissions];
    start(async () => {
      const r = edit.id ? await updateRole(edit.id, { name: edit.name, description: edit.description, permissions: perms }) : await createRole(edit.name, edit.description, perms);
      setMsg(r);
      if (r.ok) { setEdit(null); router.refresh(); }
    });
  };
  const remove = (id: string) => start(async () => { const r = await deleteRole(id); setMsg(r); if (r.ok) { setEdit(null); router.refresh(); } });

  const toggle = (key: string) => setEdit((e) => { if (!e) return e; const p = new Set(e.permissions); p.has(key) ? p.delete(key) : p.add(key); return { ...e, permissions: p }; });

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Roles &amp; permissions</h1>
          <p className="mt-2 max-w-2xl text-ad-muted">A role is a set of permissions. Everyone has exactly one role.</p>
        </div>
        {canManage ? <button type="button" onClick={openNew} className="inline-flex h-10 items-center gap-2 rounded-lg bg-ad-quick px-4 text-sm font-bold text-ad-sidebar hover:brightness-105"><Icon name="plus" size={16} /> New role</button> : null}
      </div>
      {msg ? <p className={`mt-3 text-sm ${msg.ok ? "text-emerald-400" : "text-red-400"}`} role="status">{msg.message}</p> : null}

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {roles.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => openCard(c)} className="flex h-full w-full flex-col rounded-2xl border border-ad-border bg-ad-panel p-5 text-left transition-colors hover:border-ad-accent/40 hover:bg-ad-panel2">
              <div className="flex items-start justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-ad-panel2 text-ad-accent ring-1 ring-ad-border"><Icon name="shield" size={20} /></span>
                {c.builtIn ? <span className="rounded-full bg-ad-panel2 px-2 py-0.5 text-[11px] font-semibold text-ad-muted ring-1 ring-ad-border">Built in</span> : null}
              </div>
              <span className="mt-4 font-heading text-lg font-bold text-white">{c.name}</span>
              <span className="mt-1 flex-1 text-sm text-ad-muted">{c.description}</span>
              <span className="mt-4 flex items-center justify-between text-xs text-ad-muted">
                <span>{c.id === "owner" ? "Everything" : `${c.perms} of ${PERMISSION_COUNT} permissions`}</span>
                <span>{c.people} {c.people === 1 ? "person" : "people"}</span>
              </span>
              <span className="mt-1 block h-1 overflow-hidden rounded-full bg-ad-panel2"><span className="block h-full rounded-full bg-gradient-to-r from-ad-accent to-ad-bright" style={{ width: `${(c.perms / PERMISSION_COUNT) * 100}%` }} /></span>
            </button>
          </li>
        ))}
      </ul>

      {edit ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:p-8" onClick={() => setEdit(null)}>
          <div className="w-full max-w-2xl rounded-2xl border border-ad-border bg-ad-panel p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-heading text-xl font-bold text-white">{edit.id ? (edit.builtIn ? edit.name : "Edit role") : "New role"}</h2>
              <button type="button" onClick={() => setEdit(null)} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2"><Icon name="close" size={18} /></button>
            </div>
            {edit.builtIn ? <p className="mt-1 text-sm text-ad-muted">This is a built-in role — its permissions can&apos;t be changed.</p> : null}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-ad-text">Name<input disabled={edit.builtIn} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel2 px-3 font-normal text-ad-text focus:border-ad-accent focus:outline-none disabled:opacity-60" /></label>
              <label className="block text-sm font-semibold text-ad-text">Description<input disabled={edit.builtIn} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel2 px-3 font-normal text-ad-text focus:border-ad-accent focus:outline-none disabled:opacity-60" /></label>
            </div>

            <p className="mt-5 text-sm font-semibold text-white">Permissions</p>
            <div className="mt-2 max-h-72 overflow-y-auto rounded-xl border border-ad-border">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-ad-panel2 text-xs uppercase text-ad-muted"><tr><th className="px-3 py-2">Section</th><th className="px-3 py-2 text-center">View</th><th className="px-3 py-2 text-center">Manage</th></tr></thead>
                <tbody className="divide-y divide-ad-border">
                  {SECTIONS.map((s) => (
                    <tr key={s.key}>
                      <td className="px-3 py-2 text-ad-text">{s.label}</td>
                      {["view", "manage"].map((a) => {
                        const key = `${s.key}.${a}`;
                        return <td key={a} className="px-3 py-2 text-center"><input type="checkbox" disabled={edit.builtIn} checked={edit.permissions.has(key)} onChange={() => toggle(key)} className="h-4 w-4 accent-ad-bright" /></td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!edit.builtIn ? (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <button type="button" disabled={busy || !canManage} onClick={save} className="h-10 rounded-lg bg-ad-bright px-5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50">{busy ? "Saving…" : "Save role"}</button>
                {edit.id ? <button type="button" onClick={() => { if (window.confirm(`Delete the "${edit.name}" role?`)) remove(edit.id!); }} className="h-10 rounded-lg px-4 text-sm font-semibold text-red-300 ring-1 ring-red-500/30 hover:bg-red-500/10">Delete role</button> : null}
                <button type="button" onClick={() => setEdit(null)} className="ml-auto h-10 rounded-lg px-4 text-sm font-semibold text-ad-muted ring-1 ring-ad-border hover:bg-ad-panel2">Cancel</button>
              </div>
            ) : (
              <button type="button" onClick={() => setEdit(null)} className="mt-5 h-10 w-full rounded-lg px-4 text-sm font-semibold text-ad-text ring-1 ring-ad-border hover:bg-ad-panel2">Close</button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
