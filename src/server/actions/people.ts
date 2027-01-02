"use server";

import { revalidatePath } from "next/cache";
import { hashPassword } from "@/server/auth/session";
import { allRoles, logActivity, readCustomRoles, readUsers, requirePermission, writeCustomRoles, writeUsers, type User } from "@/server/auth/people";
import { ALL_PERMISSIONS, BUILTIN_ROLES, type Role } from "@/lib/admin/rbac";
import { readContent, writeContent } from "@/server/content/store";

const fail = (e: unknown, msg: string) => ({ ok: false as const, message: e instanceof Error ? e.message : msg });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const tempPassword = () => {
  const c = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let s = "";
  for (const b of crypto.getRandomValues(new Uint8Array(10))) s += c[b % c.length];
  return `Nevada-${s}`;
};

/* ───────────────────────── Users ───────────────────────── */

export async function inviteUser(name: string, email: string, roleId: string): Promise<{ ok: boolean; message: string; tempPassword?: string }> {
  try {
    await requirePermission("users.manage");
    name = name.trim();
    email = email.trim().toLowerCase();
    if (!name) return { ok: false, message: "Please enter a name." };
    if (!EMAIL_RE.test(email)) return { ok: false, message: "Please enter a valid email address." };
    if (!(await allRoles()).some((r) => r.id === roleId)) return { ok: false, message: "Choose a role." };
    const users = await readUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) return { ok: false, message: "Someone with that email already has an account." };
    const pw = tempPassword();
    const user: User = { id: `u_${Date.now().toString(36)}`, name, email, roleId, status: "invited", passwordHash: await hashPassword(pw), createdAt: new Date().toISOString() };
    await writeUsers([user, ...users]);
    await logActivity(`Invited ${name}`, "invited");
    revalidatePath("/admin/users");
    return { ok: true, message: "Invite created.", tempPassword: pw };
  } catch (e) {
    return fail(e, "Could not invite this person.");
  }
}
export async function updateUser(id: string, patch: { name?: string; roleId?: string; status?: User["status"] }): Promise<{ ok: boolean; message: string }> {
  try {
    await requirePermission("users.manage");
    const users = await readUsers();
    const u = users.find((x) => x.id === id);
    if (!u) return { ok: false, message: "That user no longer exists." };
    if (patch.roleId && !(await allRoles()).some((r) => r.id === patch.roleId)) return { ok: false, message: "Unknown role." };
    Object.assign(u, { name: patch.name?.trim() || u.name, roleId: patch.roleId ?? u.roleId, status: patch.status ?? u.status });
    await writeUsers(users);
    await logActivity(`Updated user ${u.name}`, "updated");
    revalidatePath("/admin/users");
    return { ok: true, message: "User updated." };
  } catch (e) {
    return fail(e, "Update failed.");
  }
}
export async function resetUserPassword(id: string): Promise<{ ok: boolean; message: string; tempPassword?: string }> {
  try {
    await requirePermission("users.manage");
    const users = await readUsers();
    const u = users.find((x) => x.id === id);
    if (!u) return { ok: false, message: "That user no longer exists." };
    const pw = tempPassword();
    u.passwordHash = await hashPassword(pw);
    if (u.status === "suspended") u.status = "active";
    await writeUsers(users);
    revalidatePath("/admin/users");
    return { ok: true, message: "New temporary password created.", tempPassword: pw };
  } catch (e) {
    return fail(e, "Could not reset the password.");
  }
}
export async function deleteUser(id: string): Promise<{ ok: boolean; message: string }> {
  try {
    await requirePermission("users.manage");
    const users = await readUsers();
    const u = users.find((x) => x.id === id);
    if (!u) return { ok: false, message: "That user no longer exists." };
    await writeUsers(users.filter((x) => x.id !== id));
    await logActivity(`Removed user ${u.name}`, "deleted");
    revalidatePath("/admin/users");
    return { ok: true, message: "User removed." };
  } catch (e) {
    return fail(e, "Could not remove this user.");
  }
}

/* ───────────────────────── Roles ───────────────────────── */

export async function createRole(name: string, description: string, permissions: string[]): Promise<{ ok: boolean; message: string }> {
  try {
    await requirePermission("roles.manage");
    name = name.trim();
    if (!name) return { ok: false, message: "Please name the role." };
    const perms = permissions.filter((p) => ALL_PERMISSIONS.includes(p));
    const custom = await readCustomRoles();
    if ([...BUILTIN_ROLES, ...custom].some((r) => r.name.toLowerCase() === name.toLowerCase())) return { ok: false, message: "A role with that name already exists." };
    const role: Role = { id: `role_${Date.now().toString(36)}`, name, description: description.trim(), builtIn: false, permissions: perms };
    await writeCustomRoles([...custom, role]);
    await logActivity(`Created role ${name}`, "created");
    revalidatePath("/admin/roles");
    return { ok: true, message: "Role created." };
  } catch (e) {
    return fail(e, "Could not create the role.");
  }
}
export async function updateRole(id: string, patch: { name?: string; description?: string; permissions?: string[] }): Promise<{ ok: boolean; message: string }> {
  try {
    await requirePermission("roles.manage");
    if (BUILTIN_ROLES.some((r) => r.id === id)) return { ok: false, message: "Built-in roles can't be changed." };
    const custom = await readCustomRoles();
    const r = custom.find((x) => x.id === id);
    if (!r) return { ok: false, message: "That role no longer exists." };
    Object.assign(r, {
      name: patch.name?.trim() || r.name,
      description: patch.description?.trim() ?? r.description,
      permissions: patch.permissions ? patch.permissions.filter((p) => ALL_PERMISSIONS.includes(p)) : r.permissions,
    });
    await writeCustomRoles(custom);
    await logActivity(`Updated role ${r.name}`, "updated");
    revalidatePath("/admin/roles");
    return { ok: true, message: "Role updated." };
  } catch (e) {
    return fail(e, "Update failed.");
  }
}
export async function deleteRole(id: string): Promise<{ ok: boolean; message: string }> {
  try {
    await requirePermission("roles.manage");
    if (BUILTIN_ROLES.some((r) => r.id === id)) return { ok: false, message: "Built-in roles can't be deleted." };
    const users = await readUsers();
    if (users.some((u) => u.roleId === id)) return { ok: false, message: "Some people still have this role. Move them to another role first." };
    const custom = await readCustomRoles();
    await writeCustomRoles(custom.filter((r) => r.id !== id));
    await logActivity("Deleted a role", "deleted");
    revalidatePath("/admin/roles");
    return { ok: true, message: "Role deleted." };
  } catch (e) {
    return fail(e, "Delete failed.");
  }
}

/* ───────────────────────── Privacy & data ───────────────────────── */

type Found = { messages: unknown[]; quotes: unknown[] };
export async function findPersonData(email: string): Promise<{ ok: boolean; message?: string; data?: Found }> {
  try {
    await requirePermission("privacy.view");
    const e = email.trim().toLowerCase();
    if (!EMAIL_RE.test(e)) return { ok: false, message: "Enter a valid email address." };
    const md = (await readContent("messages").catch(() => ({}))) as { messages?: { email?: string }[] };
    const qd = (await readContent("quotes").catch(() => ({}))) as { quotes?: { email?: string }[] };
    const messages = (md.messages ?? []).filter((m) => (m.email ?? "").toLowerCase() === e);
    const quotes = (qd.quotes ?? []).filter((q) => (q.email ?? "").toLowerCase() === e);
    return { ok: true, data: { messages, quotes } };
  } catch (e) {
    return fail(e, "Search failed.");
  }
}
export async function erasePersonData(email: string): Promise<{ ok: boolean; message: string }> {
  try {
    await requirePermission("privacy.manage");
    const e = email.trim().toLowerCase();
    if (!EMAIL_RE.test(e)) return { ok: false, message: "Enter a valid email address." };
    const md = (await readContent("messages").catch(() => ({}))) as { messages?: { email?: string }[] };
    const qd = (await readContent("quotes").catch(() => ({}))) as { quotes?: { email?: string }[] };
    const msgsBefore = (md.messages ?? []).length;
    const qBefore = (qd.quotes ?? []).length;
    await writeContent("messages", { messages: (md.messages ?? []).filter((m) => (m.email ?? "").toLowerCase() !== e) });
    await writeContent("quotes", { quotes: (qd.quotes ?? []).filter((q) => (q.email ?? "").toLowerCase() !== e) });
    const removed = msgsBefore - (md.messages ?? []).filter((m) => (m.email ?? "").toLowerCase() !== e).length + (qBefore - (qd.quotes ?? []).filter((q) => (q.email ?? "").toLowerCase() !== e).length);
    await logActivity(`Erased data for ${e}`, "privacy");
    revalidatePath("/admin/messages");
    return { ok: true, message: `Erased ${removed} record${removed === 1 ? "" : "s"} for ${e}.` };
  } catch (e) {
    return fail(e, "Could not erase the data.");
  }
}
