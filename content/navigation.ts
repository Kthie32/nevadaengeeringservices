/**
 * NAVIGATION — header menu and footer "Company" links.
 *
 * The data lives in content/data/navigation.json and is edited from the admin dashboard
 * (/admin → Menus). Every href must point to a real page (or a full https:// address).
 */
import data from "./data/navigation.json";

export type NavItem = { label: string; href: string; /** Show the Services dropdown under this item. */ mega?: boolean };

export const mainNav: NavItem[] = data.mainNav;
export const footerCompanyLinks: { label: string; href: string }[] = data.footerCompanyLinks;
