import { notFound } from "next/navigation";
import { ContentEditor, type Obj } from "@/components/admin/ContentEditor";
import { iconNames } from "@/components/shared/Icon";
import { getCollection, sitePages } from "@/lib/admin/collections";
import { readContent } from "@/server/content/store";
import { requireView } from "@/server/auth/guard";

export default async function EditCollection({ params }: { params: { collection: string } }) {
  const map: Record<string, string> = { site: "settings", contact: "settings", social: "settings", settings: "settings", navigation: "menus" };
  await requireView(`${map[params.collection] ?? params.collection}.view`);
  const c = getCollection(params.collection);
  if (!c) notFound();
  const [data, svc, nws] = await Promise.all([readContent(c.name), readContent("services"), readContent("news")]);
  const links = sitePages({
    services: (svc as { services: { slug: string; title: string }[] }).services,
    news: (nws as { news: { slug: string; title: string }[] }).news,
  });
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="font-heading text-3xl font-bold text-white">{c.label}</h1>
      <p className="mt-2 max-w-2xl text-ad-muted">{c.description}</p>
      <ContentEditor name={c.name} initial={data as Obj} iconNames={iconNames} links={links} />
    </div>
  );
}
