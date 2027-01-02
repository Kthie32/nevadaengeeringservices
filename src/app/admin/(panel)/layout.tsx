import Link from "next/link";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { SidebarTop } from "@/components/admin/SidebarTop";
import { collections } from "@/lib/admin/collections";
import { getCurrentUser } from "@/server/auth/people";
import { navPermission } from "@/lib/admin/rbac";
import { storageMode } from "@/server/content/store";
import { logout } from "@/server/actions/auth";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const mode = storageMode();
  const me = await getCurrentUser();
  const perms = me?.isOwner ? ["*"] : (me?.permissions ?? []);
  const canSee = (href: string) => {
    const need = navPermission(href);
    return !need || perms.includes("*") || perms.includes(need);
  };
  const createItems = collections
    .filter((c) => "createLabel" in c && c.createLabel && canSee(`/admin/${c.name}`))
    .map((c) => ({ label: `New ${(c as { createLabel: string }).createLabel}`, href: `/admin/${c.name}?new=1` }));
  const searchItems = [
    { label: "Dashboard", href: "/admin" },
    { label: "Quote requests", href: "/admin/quote-requests" },
    { label: "Messages", href: "/admin/messages" },
    { label: "Products", href: "/admin/products", group: "Category" },
    { label: "Projects", href: "/admin/projects", group: "Category" },
    { label: "Services", href: "/admin/services", group: "Category" },
    { label: "News & Updates", href: "/admin/news", group: "Category" },
    { label: "Testimonials & Stats", href: "/admin/testimonials", group: "Category" },
    { label: "Team", href: "/admin/team", group: "Category" },
    { label: "Pages", href: "/admin/pages", group: "Website" },
    { label: "Menus", href: "/admin/menus", group: "Website" },
    { label: "Forms", href: "/admin/forms", group: "Website" },
    { label: "Media Library", href: "/admin/media", group: "Website" },
    { label: "Redirects", href: "/admin/redirects", group: "Website" },
    { label: "Users", href: "/admin/users", group: "Teams" },
    { label: "Roles & permissions", href: "/admin/roles", group: "Teams" },
    { label: "Activity log", href: "/admin/activity", group: "Teams" },
    { label: "Privacy & data", href: "/admin/privacy", group: "Teams" },
    { label: "Settings", href: "/admin/settings", group: "Settings" },
  ]
    .filter((s) => canSee(s.href))
    .filter((s) => s.href !== "/admin"); // dashboard already in the list head below
  searchItems.unshift({ label: "Dashboard", href: "/admin" });

  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[248px_1fr]">
      <aside className="flex flex-col border-r border-ad-border bg-ad-sidebar lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <SidebarTop createItems={createItems} searchItems={searchItems} />
        <div className="flex-1 pb-4">
          <AdminNav perms={perms} />
        </div>
        <div className="border-t border-ad-border px-3 py-3">
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ad-text/80 hover:bg-white/5 hover:text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-ad-muted">
              <path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            View website
          </Link>
          <form action={logout}>
            <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-ad-text/80 hover:bg-white/5 hover:text-white">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-ad-muted">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Log out
            </button>
          </form>
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-ad-panel/60 px-3 py-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ad-panel2 text-xs font-bold text-ad-accent ring-1 ring-ad-border">
              {(me?.name ?? "A").slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold text-white">{me?.name ?? "Admin"}</span>
              <span className="block truncate text-[11px] text-ad-muted">{me?.roleName ?? "Owner"}</span>
            </span>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {mode !== "local" || process.env.NODE_ENV !== "development" ? (
          <div
            className={`border-b px-6 py-2.5 text-sm ${
              mode === "github" || mode === "firebase"
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                : mode === "readonly"
                  ? "border-amber-500/20 bg-amber-500/10 text-amber-300"
                  : "border-ad-border bg-ad-panel text-ad-muted"
            }`}
          >
            {mode === "firebase"
              ? "Live editing is on (Firebase): published changes appear on the website within seconds. Every save is kept in version history."
              : mode === "github"
              ? "Live editing is on: each save is committed to GitHub and the website updates in about 1–2 minutes."
              : mode === "readonly"
                ? "Saving is turned off on this server. Add FIREBASE_SERVICE_ACCOUNT to the environment variables to enable it (see docs/DEPLOYMENT.md)."
                : "Saves go to the content files on this computer. Rebuild the site (npm run build, then npm start) to publish them — or run npm run dev to see edits instantly."}
          </div>
        ) : null}
        <main className="px-4 py-6 sm:px-6 lg:px-10 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
