import { UsersTable } from "@/components/admin/UsersTable";
import { allRoles, can, getCurrentUser, readUsers } from "@/lib/admin/people";
import { requireView } from "@/lib/admin/guardPage";

export default async function UsersPage() {
  await requireView("users.view");
  const [users, roles, me, manage] = await Promise.all([readUsers(), allRoles(), getCurrentUser(), can("users.manage")]);
  const roleName = (id: string) => roles.find((r) => r.id === id)?.name ?? "No role";
  const ownerRow = {
    id: "__owner__",
    name: me?.name ?? "System Administrator",
    email: me?.email ?? "",
    roleId: "owner",
    roleName: "Owner",
    status: "active" as const,
    lastActive: "now",
    isOwner: true,
  };
  const rows = [
    ...users.map((u) => ({ id: u.id, name: u.name, email: u.email, roleId: u.roleId, roleName: roleName(u.roleId), status: u.status, lastActive: u.lastActive ?? u.createdAt, isOwner: false })),
    ownerRow,
  ];
  return <UsersTable rows={rows} roles={roles.map((r) => ({ id: r.id, name: r.name }))} canManage={manage} />;
}
