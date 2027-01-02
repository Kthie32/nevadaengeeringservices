import { MenuEditor } from "@/components/admin/MenuEditor";
import { sitePages } from "@/lib/admin/collections";
import type { Page } from "@/lib/cms/pageSections";
import { readContent } from "@/server/content/store";
import { getMenus, type Navigation } from "@/lib/cms/menus";
import { pagePath, withSystemPages } from "@/lib/cms/systemPages";
import { requireView } from "@/server/auth/guard";

export default async function MenusPage() {
  await requireView("menus.view");
    const [nav, svc, nws, pgs, prj] = await Promise.all([readContent("navigation"), readContent("services"), readContent("news"), readContent("pages").catch(() => ({ pages: [] })), readContent("projects")]);
  const all = withSystemPages((pgs as { pages?: Page[] }).pages ?? []);
  const picks = [
    ...sitePages({ services: (svc as { services: { slug: string; title: string }[] }).services, news: (nws as { news: { slug: string; title: string }[] }).news }),
    ...all.filter((p) => p.kind !== "system" && p.status !== "archived").map((p) => ({ href: pagePath(p, all), label: `Page: ${p.title}${p.status === "published" ? "" : ` (${p.status})`}` })),
    ...(prj as { projects: { slug: string; title: string }[] }).projects.map((p) => ({ href: `/projects/${p.slug}`, label: `Project: ${p.title}` })),
  ];
  const seen = new Set<string>();
  const pages = picks.filter((p) => (seen.has(p.href) ? false : (seen.add(p.href), true))).map((p) => ({ ...p, group: "" }));
  return <MenuEditor initial={getMenus(nav as Navigation)} pages={pages} />;
}
