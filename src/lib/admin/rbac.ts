/** Roles & permissions catalogue (shared by server + client UI). No server-only imports. */

export const SECTIONS: { key: string; label: string }[] = [
  { key: "products", label: "Products" },
  { key: "projects", label: "Projects" },
  { key: "services", label: "Services" },
  { key: "news", label: "News" },
  { key: "testimonials", label: "Testimonials" },
  { key: "team", label: "Team" },
  { key: "faq", label: "FAQs" },
  { key: "gallery", label: "Gallery" },
  { key: "announcements", label: "Announcement bar" },
  { key: "pages", label: "Pages" },
  { key: "menus", label: "Menus" },
  { key: "forms", label: "Forms" },
  { key: "media", label: "Media library" },
  { key: "redirects", label: "Redirects" },
  { key: "messages", label: "Messages" },
  { key: "quoteRequests", label: "Quote requests" },
  { key: "settings", label: "Settings" },
  { key: "users", label: "Users" },
  { key: "roles", label: "Roles & permissions" },
  { key: "activity", label: "Activity log" },
  { key: "privacy", label: "Privacy & data" },
];

/** Every permission key: "<section>.view" and "<section>.manage" → 36 total. */
export const ALL_PERMISSIONS: string[] = SECTIONS.flatMap((s) => [`${s.key}.view`, `${s.key}.manage`]);
export const PERMISSION_COUNT = ALL_PERMISSIONS.length;

export type Role = { id: string; name: string; description: string; builtIn: boolean; permissions: string[] };

const viewAndManage = (keys: string[]) => keys.flatMap((k) => [`${k}.view`, `${k}.manage`]);

export const BUILTIN_ROLES: Role[] = [
  { id: "owner", name: "Owner", description: "Full access, including roles and billing-critical settings.", builtIn: true, permissions: ["*"] },
  { id: "administrator", name: "Administrator", description: "Runs the website and the team, except changing roles.", builtIn: true, permissions: ALL_PERMISSIONS.filter((p) => p !== "roles.manage") },
  { id: "editor", name: "Editor", description: "Edits pages, products, portfolio and media.", builtIn: true, permissions: viewAndManage(["products", "projects", "services", "news", "testimonials", "team", "faq", "gallery", "announcements", "pages", "menus", "forms", "media"]) },
  { id: "sales", name: "Sales", description: "Handles quote requests and messages; can read the catalogue.", builtIn: true, permissions: ["quoteRequests.view", "quoteRequests.manage", "messages.view", "messages.manage", "products.view", "projects.view", "services.view", "news.view", "testimonials.view"] },
];

export function roleHas(role: Role | undefined, perm: string): boolean {
  if (!role) return false;
  if (role.permissions.includes("*")) return true;
  return role.permissions.includes(perm);
}
export function permCount(role: Role): number {
  return role.permissions.includes("*") ? PERMISSION_COUNT : role.permissions.filter((p) => ALL_PERMISSIONS.includes(p)).length;
}

/** Which permission a sidebar link needs (so we can hide links a role can't use). */
export function navPermission(href: string): string | null {
  const map: Record<string, string> = {
    "/admin/quote-requests": "quoteRequests.view",
    "/admin/messages": "messages.view",
    "/admin/products": "products.view",
    "/admin/projects": "projects.view",
    "/admin/services": "services.view",
    "/admin/news": "news.view",
    "/admin/testimonials": "testimonials.view",
    "/admin/team": "team.view",
    "/admin/faq": "faq.view",
    "/admin/gallery": "gallery.view",
    "/admin/announcements": "announcements.view",
    "/admin/templates": "pages.view",
    "/admin/pages": "pages.view",
    "/admin/menus": "menus.view",
    "/admin/forms": "forms.view",
    "/admin/media": "media.view",
    "/admin/redirects": "redirects.view",
    "/admin/users": "users.view",
    "/admin/roles": "roles.view",
    "/admin/activity": "activity.view",
    "/admin/privacy": "privacy.view",
    "/admin/settings": "settings.view",
    "/admin/settings/branding": "settings.view",
  };
  return map[href] ?? null; // null = always visible (e.g. Dashboard)
}

