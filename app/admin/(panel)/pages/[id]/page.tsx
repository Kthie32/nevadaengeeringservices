import { notFound } from "next/navigation";
import { PageEditor } from "@/components/admin/PageEditor";
import { iconNames } from "@/components/Icon";
import { sitePages } from "@/lib/admin/collections";
import type { Page } from "@/lib/admin/pageSections";
import { readContent } from "@/lib/admin/store";

export default async function EditPage({ params }: { params: { id: string } }) {
  const [d, svc, nws] = await Promise.all([readContent("pages"), readContent("services"), readContent("news")]);
  const page = ((d as { pages?: Page[] }).pages ?? []).find((p) => p.id === params.id);
  if (!page) notFound();
  const links = sitePages({
    services: (svc as { services: { slug: string; title: string }[] }).services,
    news: (nws as { news: { slug: string; title: string }[] }).news,
  });
  return <PageEditor page={page} iconNames={iconNames} links={links} />;
}
