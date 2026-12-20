/**
 * MENUS & NAVIGATION model (navigation.json → "menus"). Shared by server, admin and public site.
 *
 * A menu has a location (where the site shows it) and nested items (dropdowns). Pages appear in
 * navigation ONLY through menus — a page's parent/child relationship never adds it to a menu.
 * For backward compatibility the old `mainNav` / `footerCompanyLinks` lists are still written
 * (derived from the header/footer menus) and read when no `menus` exist yet.
 */
export type MenuItem = { id: string; label: string; href: string; newTab?: boolean; hidden?: boolean; mega?: boolean; children?: MenuItem[] };
export type MenuLocation = "header" | "footer" | "footerBottom" | "topbar" | "mobile" | "custom";
export type Menu = { id: string; name: string; location: MenuLocation; items: MenuItem[]; cta?: { show: boolean; label: string; href: string }; useHeader?: boolean };
export type Navigation = { mainNav?: { label: string; href: string; mega?: boolean }[]; footerCompanyLinks?: { label: string; href: string }[]; menus?: Menu[] };

export const LOCATIONS: { id: MenuLocation; label: string; help: string }[] = [
  { id: "header", label: "Main header menu", help: "The menu at the top of every page (desktop)." },
  { id: "mobile", label: "Mobile menu", help: "The full-screen menu on phones. Can reuse the header menu." },
  { id: "footer", label: "Footer — Company links", help: "The Company column in the footer." },
  { id: "footerBottom", label: "Footer — bottom links", help: "Small links next to the copyright (Privacy, Terms…)." },
  { id: "topbar", label: "Top bar links", help: "Small links in the thin bar above the header." },
  { id: "custom", label: "Custom menu", help: "Use it on any page with a “Links / sub-pages” section." },
];

let n = 0;
const mid = () => `mi${Date.now().toString(36)}${(n++).toString(36)}`;

/** Menus, migrating from the old lists when needed. Always returns the standard menus. */
export function getMenus(nav: Navigation): Menu[] {
  const menus = Array.isArray(nav.menus) ? [...nav.menus] : [];
  const ensure = (id: string, make: () => Menu) => {
    if (!menus.some((m) => m.id === id)) menus.push(make());
  };
  ensure("header", () => ({
    id: "header",
    name: "Main header menu",
    location: "header",
    items: (nav.mainNav ?? []).map((i, k) => ({ id: `h${k}`, label: i.label, href: i.href, mega: !!i.mega, children: [] })),
    cta: { show: true, label: "Get a Quote", href: "/quote" },
  }));
  ensure("mobile", () => ({ id: "mobile", name: "Mobile menu", location: "mobile", items: [], useHeader: true }));
  ensure("footer", () => ({ id: "footer", name: "Footer — Company links", location: "footer", items: (nav.footerCompanyLinks ?? []).map((i, k) => ({ id: `f${k}`, label: i.label, href: i.href })) }));
  ensure("footerBottom", () => ({ id: "footerBottom", name: "Footer — bottom links", location: "footerBottom", items: [] }));
  ensure("topbar", () => ({ id: "topbar", name: "Top bar links", location: "topbar", items: [] }));
  return menus;
}

export const menuAt = (menus: Menu[], location: MenuLocation) => menus.find((m) => m.location === location);

/** Navigation object to save: menus + the legacy lists derived from them. */
export function toNavigation(prev: Navigation, menus: Menu[]): Navigation {
  const header = menuAt(menus, "header");
  const footer = menuAt(menus, "footer");
  return {
    ...prev,
    menus,
    mainNav: (header?.items ?? []).filter((i) => !i.hidden).map((i) => ({ label: i.label, href: i.href, mega: !!i.mega })),
    footerCompanyLinks: (footer?.items ?? []).filter((i) => !i.hidden).map((i) => ({ label: i.label, href: i.href })),
  };
}

const SAFE_HREF = /^(\/(?!\/)[^\s"'<>]*|#[\w-]*|tel:[+\d\s()-]+|mailto:[^\s"'<>]+|https?:\/\/[^\s"'<>]+)$/;

/** Validates menus from the editor: safe links, bounded sizes, max 3 levels. */
export function sanitizeMenus(input: unknown): { menus?: Menu[]; error?: string } {
  if (!Array.isArray(input)) return { error: "Invalid menus." };
  const clean = (items: unknown, depth: number): MenuItem[] | string => {
    if (!Array.isArray(items)) return [];
    if (depth > 3) return "Menus can be nested at most 3 levels deep.";
    const out: MenuItem[] = [];
    for (const raw of items.slice(0, 60)) {
      const i = raw as MenuItem;
      const label = String(i?.label ?? "").replace(/[<>]/g, "").trim().slice(0, 60);
      const href = String(i?.href ?? "").trim().slice(0, 500);
      if (!label) return "Every menu item needs a label.";
      if (!SAFE_HREF.test(href)) return `The link for “${label}” is not valid. Use a page address like /about, or a full https:// link.`;
      const kids = clean(i.children, depth + 1);
      if (typeof kids === "string") return kids;
      out.push({ id: String(i.id || mid()).slice(0, 40), label, href, ...(i.newTab ? { newTab: true } : {}), ...(i.hidden ? { hidden: true } : {}), ...(i.mega ? { mega: true } : {}), ...(kids.length ? { children: kids } : {}) });
    }
    return out;
  };
  const menus: Menu[] = [];
  for (const raw of input.slice(0, 20)) {
    const m = raw as Menu;
    const loc = LOCATIONS.some((l) => l.id === m.location) ? m.location : "custom";
    const items = clean(m.items, 1);
    if (typeof items === "string") return { error: `${m.name || "Menu"}: ${items}` };
    const cta = m.cta ? { show: !!m.cta.show, label: String(m.cta.label ?? "").replace(/[<>]/g, "").slice(0, 40), href: SAFE_HREF.test(String(m.cta.href ?? "")) ? String(m.cta.href) : "/quote" } : undefined;
    menus.push({ id: String(m.id || mid()).slice(0, 40), name: String(m.name ?? "Menu").replace(/[<>]/g, "").slice(0, 60), location: loc, items, ...(cta ? { cta } : {}), ...(m.useHeader ? { useHeader: true } : {}) });
  }
  for (const l of ["header", "footer", "mobile", "footerBottom", "topbar"] as MenuLocation[]) if (menus.filter((m) => m.location === l).length > 1) return { error: `Only one menu can be the “${LOCATIONS.find((x) => x.id === l)?.label}”.` };
  return { menus };
}

export const newMenuItemId = mid;
