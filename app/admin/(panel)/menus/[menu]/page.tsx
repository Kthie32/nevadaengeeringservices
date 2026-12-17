import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentEditor, type Obj } from "@/components/admin/ContentEditor";
import { Icon } from "@/components/Icon";
import { iconNames } from "@/components/Icon";
import { sitePages } from "@/lib/admin/collections";
import { readContent } from "@/lib/admin/store";

const MENUS: Record<string, { key: string; title: string; note: string }> = {
  header: { key: "mainNav", title: "Main menu", note: "The menu at the top of every page." },
  footer: { key: "footerCompanyLinks", title: "Footer: Company", note: "The Company links column in the footer." },
};

export default async function EditMenu({ params }: { params: { menu: string } }) {
  const menu = MENUS[params.menu];
  if (!menu) notFound();
  const [data, svc, nws] = await Promise.all([readContent("navigation"), readContent("services"), readContent("news")]);
  const links = sitePages({
    services: (svc as { services: { slug: string; title: string }[] }).services,
    news: (nws as { news: { slug: string; title: string }[] }).news,
  });
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/menus" className="inline-flex items-center gap-1 text-sm text-ad-muted hover:text-ad-accent">
        <Icon name="chevronDown" size={16} className="rotate-90" /> All menus
      </Link>
      <h1 className="mt-2 font-heading text-3xl font-bold text-white">{menu.title}</h1>
      <p className="mt-2 max-w-2xl text-ad-muted">{menu.note} Use ↑ ↓ to reorder, and start typing a link to pick any page on the site.</p>
      <ContentEditor name="navigation" initial={data as Obj} only={menu.key} iconNames={iconNames} links={links} />
    </div>
  );
}
