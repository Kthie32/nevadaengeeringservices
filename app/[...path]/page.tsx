import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { SectionView } from "@/components/pages/SectionView";
import { pages } from "@/content/pages";
import { livePage, type Page } from "@/lib/admin/pageSections";
import { breadcrumbs, pagePath, withSystemPages } from "@/lib/cms/systemPages";
import { ensureContent } from "@/lib/liveContent";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

/**
 * Pages created in Admin → Website → Pages, at their configured address — including child pages
 * (e.g. /about/our-history). Only PUBLISHED pages are public; drafts, unpublished and archived pages
 * 404 for visitors. Admins in preview mode see the draft.
 */
export const dynamicParams = true;

type Params = { params: { path: string[] } };

function find(path: string[]): { page: Page; all: Page[] } | null {
  const all = withSystemPages(pages);
  const target = `/${path.map((s) => decodeURIComponent(s)).join("/")}`.toLowerCase();
  const page = all.find((p) => p.kind !== "system" && pagePath(p, all).toLowerCase() === target);
  return page ? { page, all } : null;
}

function view(page: Page) {
  if (draftMode().isEnabled) return { title: page.title, seo: page.seo, featuredImage: page.featuredImage, noindex: page.noindex, sections: page.sections };
  return livePage(page);
}

export async function generateStaticParams() {
  await ensureContent();
  const all = withSystemPages(pages);
  return all.filter((p) => p.kind !== "system" && livePage(p)).map((p) => ({ path: pagePath(p, all).split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: Params) {
  await ensureContent();
  const hit = find(params.path);
  const v = hit && view(hit.page);
  if (!hit || !v) return {};
  const meta = pageMetadata({
    title: v.seo.title || v.title,
    description: v.seo.description || `${v.title} — Nevada Engineering Services and Supplies Ltd.`,
    path: pagePath(hit.page, hit.all),
    ...(v.featuredImage?.src ? { image: v.featuredImage.src, imageAlt: v.featuredImage.alt } : {}),
  });
  return v.noindex ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export default async function CustomPage({ params }: Params) {
  await ensureContent();
  const hit = find(params.path);
  const v = hit && view(hit.page);
  if (!hit || !v) notFound();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(breadcrumbs(hit.page, hit.all))} />
      {v.sections.map((s) => (
        <SectionView key={s.id} section={s} ctx={{ page: hit.page, pages: hit.all, preview: draftMode().isEnabled }} />
      ))}
    </>
  );
}
