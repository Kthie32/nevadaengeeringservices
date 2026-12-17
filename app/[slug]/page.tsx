import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { SectionView } from "@/components/pages/SectionView";
import { getPublishedPage, publishedPages } from "@/content/pages";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const dynamicParams = false; // only published pages render; everything else 404s

export function generateStaticParams() {
  return publishedPages.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const page = getPublishedPage(params.slug);
  if (!page) return {};
  return pageMetadata({
    title: page.seo.title || page.title,
    description: page.seo.description || `${page.title} — Nevada Engineering Services and Supplies Ltd.`,
    path: `/${page.slug}`,
  });
}

export default function CustomPage({ params }: { params: { slug: string } }) {
  const page = getPublishedPage(params.slug);
  if (!page) notFound();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: page.title, path: `/${page.slug}` }])} />
      {page.sections.map((s) => (
        <SectionView key={s.id} section={s} />
      ))}
    </>
  );
}
