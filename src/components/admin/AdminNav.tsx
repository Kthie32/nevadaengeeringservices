"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/shared/Icon";
import { navPermission } from "@/lib/admin/rbac";

type NavLink = { href: string; label: string; icon: string; exact?: boolean };

const TOP: NavLink[] = [
  { href: "/admin", label: "Dashboard", icon: "design", exact: true },
  { href: "/admin/quote-requests", label: "Quote requests", icon: "quote" },
  { href: "/admin/messages", label: "Messages", icon: "mail" },
];

const GROUPS: { title: string; items: NavLink[] }[] = [
  {
    title: "Content",
    items: [
      { href: "/admin/products", label: "Products", icon: "box" },
      { href: "/admin/projects", label: "Projects", icon: "layers" },
      { href: "/admin/services", label: "Services", icon: "gear" },
      { href: "/admin/news", label: "News & Updates", icon: "quote" },
      { href: "/admin/testimonials", label: "Testimonials & Stats", icon: "award" },
      { href: "/admin/team", label: "Team", icon: "users" },
      { href: "/admin/faq", label: "FAQs", icon: "quote" },
      { href: "/admin/gallery", label: "Gallery", icon: "layers" },
      { href: "/admin/announcements", label: "Announcement bar", icon: "quote" },
    ],
  },
  {
    title: "Website structure",
    items: [
      { href: "/admin/pages", label: "Pages", icon: "design" },
      { href: "/admin/templates", label: "Template library", icon: "template" },
      { href: "/admin/menus", label: "Menus & navigation", icon: "menu" },
      { href: "/admin/forms", label: "Forms", icon: "layers" },
      { href: "/admin/media", label: "Media Library", icon: "upload" },
      { href: "/admin/redirects", label: "Redirects", icon: "arrowRight" },
    ],
  },
  {
    title: "Design",
    items: [{ href: "/admin/settings/branding", label: "Branding & identity", icon: "palette" }],
  },
  {
    title: "Teams",
    items: [
      { href: "/admin/users", label: "Users", icon: "users" },
      { href: "/admin/roles", label: "Roles & permissions", icon: "shield" },
      { href: "/admin/activity", label: "Activity log", icon: "clock" },
      { href: "/admin/privacy", label: "Privacy & data", icon: "shield" },
    ],
  },
];

export function AdminNav({ perms }: { perms: string[] }) {
  const pathname = usePathname() ?? "";
  const allowed = (href: string) => {
    const need = navPermission(href);
    return !need || perms.includes("*") || perms.includes(need);
  };
  const item = ({ href, label, icon, exact }: NavLink) => {
    if (!allowed(href)) return null;
    const active = exact ? pathname === href : (pathname === href || pathname.startsWith(`${href}/`)) && !(href === "/admin/settings" && pathname.startsWith("/admin/settings/branding"));
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
          active ? "bg-ad-panel2 font-semibold text-white" : "font-medium text-ad-text/80 hover:bg-white/5 hover:text-white"
        }`}
      >
        <Icon name={icon} size={18} className={active ? "text-ad-accent" : "text-ad-muted"} />
        {label}
      </Link>
    );
  };
  const heading = (t: string) => <p className="px-3 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ad-muted/80">{t}</p>;

  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-0.5 px-3">
      {TOP.map(item)}
      {GROUPS.map((g) =>
        g.items.some((i) => allowed(i.href)) ? (
          <div key={g.title} className="flex flex-col gap-0.5">
            {heading(g.title)}
            {g.items.map(item)}
          </div>
        ) : null,
      )}
      {allowed("/admin/settings") ? (
        <div className="flex flex-col gap-0.5">
          {heading("Settings")}
          {item({ href: "/admin/settings", label: "Settings", icon: "gear" })}
        </div>
      ) : null}
    </nav>
  );
}
