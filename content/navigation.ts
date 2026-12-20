import { onContent } from "./live";
import { getMenus, menuAt, type Menu, type MenuItem, type Navigation } from "@/lib/cms/menus";

/** A navigation link (nested items = dropdowns). Managed in Admin → Website → Menus & navigation. */
export type NavItem = { label: string; href: string; /** Show the Services mega menu under this item. */ mega?: boolean; newTab?: boolean; hidden?: boolean; children?: NavItem[] };

export let menus: Menu[] = [];
export let mainNav: NavItem[] = [];
export let mobileNav: NavItem[] = [];
export let footerCompanyLinks: NavItem[] = [];
export let footerBottomLinks: NavItem[] = [];
export let topbarLinks: NavItem[] = [];
export let headerCta: { show: boolean; label: string; href: string } = { show: true, label: "Get a Quote", href: "/quote" };

const visible = (items: MenuItem[] = []): NavItem[] => items.filter((i) => !i.hidden).map((i) => ({ ...i, children: visible(i.children) }));

onContent((b) => {
  menus = getMenus(b.navigation as Navigation);
  const header = menuAt(menus, "header");
  const mobile = menuAt(menus, "mobile");
  mainNav = visible(header?.items);
  mobileNav = mobile && !mobile.useHeader && mobile.items.length ? visible(mobile.items) : [];
  footerCompanyLinks = visible(menuAt(menus, "footer")?.items);
  footerBottomLinks = visible(menuAt(menus, "footerBottom")?.items);
  topbarLinks = visible(menuAt(menus, "topbar")?.items);
  headerCta = header?.cta ?? { show: true, label: "Get a Quote", href: "/quote" };
});

