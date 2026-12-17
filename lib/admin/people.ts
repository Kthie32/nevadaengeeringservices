import "server-only";
import { cookies } from "next/headers";
import { ownerEmail, readSession, SESSION_COOKIE } from "@/lib/admin/auth";
import { BUILTIN_ROLES, roleHas, type Role } from "@/lib/admin/rbac";
import { readContent, writeContent } from "@/lib/admin/store";

export type User = { id: string; name: string; email: string; roleId: string; status: "active" | "invited" | "suspended"; passwordHash?: string; createdAt: string; lastActive?: string };
export type CurrentUser = { email: string; name: string; roleId: string; roleName: string; permissions: string[]; isOwner: boolean };

export async function readUsers(): Promise<User[]> {
  const d = (await readContent("users").catch(() => ({}))) as { users?: User[] };
  return Array.isArray(d.users) ? d.users : [];
}
export async function writeUsers(users: User[]): Promise<void> {
  await writeContent("users", { users });
}
export async function readCustomRoles(): Promise<Role[]> {
  const d = (await readContent("roles").catch(() => ({}))) as { roles?: Role[] };
  return Array.isArray(d.roles) ? d.roles : [];
}
export async function writeCustomRoles(roles: Role[]): Promise<void> {
  await writeContent("roles", { roles });
}
export async function allRoles(): Promise<Role[]> {
  return [...BUILTIN_ROLES, ...(await readCustomRoles())];
}
export async function getRole(id: string): Promise<Role | undefined> {
  return (await allRoles()).find((r) => r.id === id);
}

/** The signed-in person, resolved from the session cookie. Env Owner is synthetic. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await readSession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) return null;
  const owner = BUILTIN_ROLES[0];
  // Owner = the env login (matching email, or any login when no ADMIN_EMAIL is set).
  if (!ownerEmail() || session.email === ownerEmail()) {
    return { email: session.email || "owner", name: "System Administrator", roleId: "owner", roleName: "Owner", permissions: owner.permissions, isOwner: true };
  }
  const users = await readUsers();
  const u = users.find((x) => x.email.toLowerCase() === session.email);
  if (!u || u.status === "suspended") return { email: session.email, name: session.email, roleId: "none", roleName: "No role", permissions: [], isOwner: false };
  const role = (await allRoles()).find((r) => r.id === u.roleId);
  return { email: u.email, name: u.name, roleId: u.roleId, roleName: role?.name ?? "No role", permissions: role?.permissions ?? [], isOwner: false };
}

export async function can(perm: string): Promise<boolean> {
  const me = await getCurrentUser();
  if (!me) return false;
  if (me.isOwner || me.permissions.includes("*")) return true;
  return me.permissions.includes(perm);
}
export async function requirePermission(perm: string): Promise<void> {
  if (!(await can(perm))) throw new Error("You don't have permission to do that. Ask an administrator.");
}

/** Append an activity entry (best-effort, private, never throws). */
export async function logActivity(what: string, type: string, who?: string): Promise<void> {
  try {
    const me = who ?? (await getCurrentUser())?.name ?? "System";
    const d = (await readContent("activity").catch(() => ({}))) as { activity?: unknown[] };
    const list = Array.isArray(d.activity) ? d.activity : [];
    await writeContent("activity", { activity: [{ id: `ac_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, what, who: me, type, at: new Date().toISOString() }, ...list].slice(0, 2000) });
  } catch {
    /* ignore */
  }
}

/** Role helper re-export for convenience. */
export { roleHas };
