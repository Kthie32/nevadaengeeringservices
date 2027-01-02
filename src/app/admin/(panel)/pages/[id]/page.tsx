import { notFound } from "next/navigation";
import { listSavedTemplates } from "@/server/actions/cms";
import { PageEditor } from "@/components/admin/PageEditor";
import { iconNames } from "@/components/shared/Icon";
import type { FormConfig } from "@/content/forms";
import type { Album } from "@/content/gallery";
import { sitePages } from "@/lib/admin/collections";
import type { Page } from "@/lib/cms/pageSections";
import { readContent } from "@/server/content/store";
import { getSystemPage, pagePath, withSystemPages } from "@/lib/cms/systemPages";
import { requireView } from "@/server/auth/guard";

export default async function EditPage({ params }: { params: { id: string } }) {
  await requireView("pages.view");
    const [d, svc, nws, frm, gal, prd, faq, templates] = await Promise.all([
    readContent("pages"),
    readContent("services"),
    readContent("news"),
    readContent("forms"),
    readContent("gallery").catch(() => ({ albums: [] })),
    readContent("products"),
    readContent("faq").catch(() => ({ faqs: [] })),
    listSavedTemplates().catch(() => []),
  ]);
  const all = withSystemPages((d as { pages?: Page[] }).pages ?? []);
  const page = all.find((p) => p.id === params.id);
  if (!page) notFound();
  const services = (svc as { services: { slug: string; title: string }[] }).services;
  const links = [
    ...sitePages({ services, news: (nws as { news: { slug: string; title: string }[] }).news }),
    ...all.filter((p) => p.kind !== "system" && p.status !== "archived").map((p) => ({ href: pagePath(p, all), label: `Page: ${p.title}` })),
  ];
  const lookups = {
    forms: (frm as { forms: FormConfig[] }).forms.map((f) => ({ value: f.key, label: `${f.name}${f.active ? "" : " (inactive)"}` })),
    albums: ((gal as { albums?: Album[] }).albums ?? []).map((a) => ({ value: a.slug, label: a.title })),
    categories: (prd as { productCategories: { slug: string; name: string }[] }).productCategories.map((c) => ({ value: c.slug, label: `Products in: ${c.name}` })),
    services: services.map((s) => ({ value: s.slug, label: s.title })),
    faqCategories: Array.from(new Set(((faq as { faqs?: { category?: string }[] }).faqs ?? []).map((f) => f.category ?? "").filter(Boolean))),
  };
  if (page.kind === "system" && !getSystemPage(page.systemKey ?? "")) notFound();
  return <PageEditor key={page.id} page={page} allPages={all} iconNames={iconNames} links={links} lookups={lookups} savedTemplates={templates} />;
}
