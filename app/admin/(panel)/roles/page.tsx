import { RolesManager } from "@/components/admin/RolesManager";
import { allRoles, can, readUsers } from "@/lib/admin/people";
import { permCount } from "@/lib/admin/rbac";

export default async function RolesPage() {
  const [roles, users, manage] = await Promise.all([allRoles(), readUsers(), can("roles.manage")]);
  const people = (id: string) => (id === "owner" ? 1 : 0) + users.filter((u) => u.roleId === id).length;
  const cards = roles.map((r) => ({ id: r.id, name: r.name, description: r.description, builtIn: r.builtIn, permissions: r.permissions, perms: permCount(r), people: people(r.id) }));
  return <RolesManager roles={cards} canManage={manage} />;
}
