"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { deleteUser, inviteUser, resetUserPassword, updateUser } from "@/server/actions/people";
import { Icon } from "@/components/shared/Icon";

type Row = { id: string; name: string; email: string; roleId: string; roleName: string; status: "active" | "invited" | "suspended"; lastActive: string; isOwner: boolean };
type Tab = "all" | "active" | "invited" | "suspended";

const fmt = (v: string) => (v === "now" ? "just now" : new Date(v).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }));

export function UsersTable({ rows, roles, canManage }: { rows: Row[]; roles: { id: string; name: string }[]; canManage: boolean }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);
  const [invite, setInvite] = useState({ name: "", email: "", roleId: roles.find((r) => r.id === "editor")?.id ?? roles[0]?.id ?? "" });
  const [tempPw, setTempPw] = useState<{ name: string; pw: string } | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, start] = useTransition();

  const counts = { all: rows.length, active: rows.filter((r) => r.status === "active").length, invited: rows.filter((r) => r.status === "invited").length, suspended: rows.filter((r) => r.status === "suspended").length };
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => (tab === "all" || r.status === tab) && (!q || `${r.name} ${r.email}`.toLowerCase().includes(q)));
  }, [rows, tab, query]);

  const run = (fn: () => Promise<{ ok: boolean; message: string; tempPassword?: string }>, name?: string) =>
    start(async () => {
      const r = await fn();
      setMsg(r);
      if (r.ok) {
        setMenu(null);
        setInviting(false);
        if (r.tempPassword) setTempPw({ name: name ?? "the user", pw: r.tempPassword });
        router.refresh();
      }
    });

  const tabBtn = (id: Tab, label: string, n: number) => (
    <button type="button" onClick={() => setTab(id)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === id ? "bg-ad-panel2 text-white" : "text-ad-muted hover:text-white"}`}>
      {label}<span className="ml-1.5 rounded-full bg-ad-panel2 px-1.5 text-xs text-ad-muted">{n}</span>
    </button>
  );

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Users</h1>
          <p className="mt-2 max-w-2xl text-ad-muted">People who can sign in to this dashboard. Accounts are by invitation only.</p>
        </div>
        <Link href="/admin/roles" className="inline-flex h-10 items-center gap-2 rounded-lg border border-ad-border bg-ad-panel px-4 text-sm font-semibold text-ad-text hover:bg-ad-panel2"><Icon name="shield" size={16} /> Roles & permissions</Link>
      </div>

      {!canManage ? <p className="mt-4 rounded-xl border border-ad-border bg-ad-panel2 p-3 text-sm text-ad-muted">You can view the team but only an administrator can invite or change people.</p> : null}

      <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl border border-ad-border bg-ad-panel p-1">
        {tabBtn("all", "All", counts.all)}{tabBtn("active", "Active", counts.active)}{tabBtn("invited", "Invited", counts.invited)}{tabBtn("suspended", "Suspended", counts.suspended)}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="relative min-w-0 flex-1 basis-56"><span className="sr-only">Search people</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or email…" className="h-10 w-full rounded-lg border border-ad-border bg-ad-panel px-4 text-sm text-ad-text placeholder:text-ad-muted focus:border-ad-accent focus:outline-none" />
        </label>
        {canManage ? <button type="button" onClick={() => setInviting(true)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-ad-quick px-4 text-sm font-bold text-ad-sidebar hover:brightness-105"><Icon name="plus" size={16} /> Invite someone</button> : null}
      </div>
      {msg ? <p className={`mt-3 text-sm ${msg.ok ? "text-emerald-400" : "text-red-400"}`} role="status">{msg.message}</p> : null}

      <div className="mt-4 overflow-hidden rounded-2xl border border-ad-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-ad-panel text-xs uppercase tracking-wide text-ad-muted">
            <tr><th className="px-4 py-3">Person</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="hidden px-4 py-3 sm:table-cell">Last active</th><th className="px-2 py-3" /></tr>
          </thead>
          <tbody className="divide-y divide-ad-border bg-ad-panel/50">
            {list.map((u) => (
              <tr key={u.id} className="hover:bg-ad-panel2/40">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ad-panel2 text-xs font-bold text-ad-accent ring-1 ring-ad-border">{u.name.slice(0, 2).toUpperCase()}</span>
                    <span><span className="block font-semibold text-white">{u.name}{u.isOwner ? <span className="ml-1 text-xs font-normal text-ad-muted">(you)</span> : null}</span><span className="block text-xs text-ad-muted">{u.email}</span></span>
                  </div>
                </td>
                <td className="px-4 py-3"><span className="rounded-full bg-ad-panel2 px-2.5 py-1 text-xs font-semibold text-ad-text ring-1 ring-ad-border">{u.roleName}</span></td>
                <td className="px-4 py-3"><span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${u.status === "active" ? "text-emerald-300" : u.status === "invited" ? "text-amber-300" : "text-red-300"}`}><span className="h-1.5 w-1.5 rounded-full bg-current" /> {u.status[0].toUpperCase() + u.status.slice(1)}</span></td>
                <td className="hidden px-4 py-3 text-ad-muted sm:table-cell">{u.status === "invited" ? "Invited " : ""}{fmt(u.lastActive)}</td>
                <td className="relative px-2 py-3 text-right">
                  {u.isOwner || !canManage ? <span className="text-ad-muted/40">—</span> : (
                    <>
                      <button type="button" aria-label="Actions" onClick={() => setMenu(menu === u.id ? null : u.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ad-muted hover:bg-ad-panel2 hover:text-white">⋯</button>
                      {menu === u.id ? (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
                          <div className="absolute right-2 top-11 z-20 w-48 overflow-hidden rounded-xl border border-ad-border bg-ad-panel py-1 text-left shadow-xl">
                            <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase text-ad-muted">Change role</p>
                            {roles.map((r) => (
                              <button key={r.id} type="button" disabled={r.id === u.roleId} onClick={() => run(() => updateUser(u.id, { roleId: r.id }))} className="block w-full px-3 py-1.5 text-left text-sm text-ad-text hover:bg-ad-panel2 disabled:text-ad-muted">{r.name}{r.id === u.roleId ? " ✓" : ""}</button>
                            ))}
                            <div className="my-1 border-t border-ad-border" />
                            <button type="button" onClick={() => run(() => resetUserPassword(u.id), u.name)} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">Reset password</button>
                            <button type="button" onClick={() => run(() => updateUser(u.id, { status: u.status === "suspended" ? "active" : "suspended" }))} className="block w-full px-3 py-2 text-left text-sm text-ad-text hover:bg-ad-panel2">{u.status === "suspended" ? "Reactivate" : "Suspend"}</button>
                            <button type="button" onClick={() => { if (window.confirm(`Remove ${u.name}'s access?`)) run(() => deleteUser(u.id)); }} className="block w-full px-3 py-2 text-left text-sm text-red-300 hover:bg-red-500/10">Remove</button>
                          </div>
                        </>
                      ) : null}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-ad-muted">Showing {list.length} of {rows.length}</p>

      {inviting ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:p-10" onClick={() => setInviting(false)}>
          <div className="w-full max-w-md rounded-2xl border border-ad-border bg-ad-panel p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-heading text-xl font-bold text-white">Invite someone</h2>
            <p className="mt-1 text-sm text-ad-muted">They&apos;ll get a temporary password you can share. (Invite emails need email setup; until then, copy the password shown.)</p>
            <div className="mt-4 space-y-3">
              <label className="block text-sm font-semibold text-ad-text">Name<input value={invite.name} onChange={(e) => setInvite({ ...invite, name: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel2 px-3 font-normal text-ad-text focus:border-ad-accent focus:outline-none" /></label>
              <label className="block text-sm font-semibold text-ad-text">Email<input type="email" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel2 px-3 font-normal text-ad-text focus:border-ad-accent focus:outline-none" /></label>
              <label className="block text-sm font-semibold text-ad-text">Role
                <select value={invite.roleId} onChange={(e) => setInvite({ ...invite, roleId: e.target.value })} className="mt-1 h-10 w-full rounded-xl border border-ad-border bg-ad-panel2 px-3 font-normal text-ad-text focus:border-ad-accent focus:outline-none">
                  {roles.filter((r) => r.id !== "owner").map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-5 flex gap-2">
              <button type="button" disabled={busy} onClick={() => run(() => inviteUser(invite.name, invite.email, invite.roleId), invite.name)} className="h-10 rounded-lg bg-ad-bright px-5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-50">{busy ? "Inviting…" : "Send invite"}</button>
              <button type="button" onClick={() => setInviting(false)} className="h-10 rounded-lg px-4 text-sm font-semibold text-ad-muted ring-1 ring-ad-border hover:bg-ad-panel2">Cancel</button>
            </div>
          </div>
        </div>
      ) : null}

      {tempPw ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setTempPw(null)}>
          <div className="w-full max-w-md rounded-2xl border border-ad-border bg-ad-panel p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-heading text-lg font-bold text-white">Temporary password</h2>
            <p className="mt-1 text-sm text-ad-muted">Share this with {tempPw.name} so they can sign in. It&apos;s shown once.</p>
            <div className="mt-4 flex items-center gap-2">
              <code className="flex-1 rounded-lg bg-ad-panel2 px-3 py-2 font-mono text-sm text-ad-text">{tempPw.pw}</code>
              <button type="button" onClick={() => navigator.clipboard?.writeText(tempPw.pw)} className="rounded-lg bg-ad-bright px-4 py-2 text-sm font-semibold text-white hover:brightness-110">Copy</button>
            </div>
            <button type="button" onClick={() => setTempPw(null)} className="mt-5 h-10 w-full rounded-lg px-4 text-sm font-semibold text-ad-text ring-1 ring-ad-border hover:bg-ad-panel2">Done</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
