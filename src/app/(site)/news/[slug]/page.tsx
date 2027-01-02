import Image from "next/image";
import { CtaBand, PageHero } from "@/components/shared/sections";
import { ButtonSecondary, Section } from "@/components/shared/ui";
import { news } from "@/content/news";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/format";
import { ensureContent } from "@/server/content/live";
import { notFoundOrRedirect } from "@/server/content/redirects";

type Params = { params: { slug: string } };

export const dynamicParams = true; // new items published in the admin work without a rebuild

export async function generateStaticParams() {
  await ensureContent();
  return news.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params) {
  await ensureContent();
  const post = news.find((p) => p.slug === params.slug);
  if (!post) return {};
  return pageMetadata({
    title: post.metaTitle,
    description: post.metaDescription,
    path: `/news/${post.slug}`,
    image: post.image.src,
    imageAlt: post.image.alt,
    type: "article",
  });
}

export default async function NewsPostPage({ params }: Params) {
  await ensureContent();
  const post = news.find((p) => p.slug === params.slug);
  if (!post) return notFoundOrRedirect(`/news/${params.slug}`);

  return (
    <>
      <PageHero
        crumbs={[
          { name: "News", path: "/news" },
          { name: post.title, path: `/news/${post.slug}` },
        ]}
        eyebrow="News & Updates"
        title={post.title}
      />
      <Section>
        <article className="mx-auto max-w-prose">
          {post.date ? (
            <time dateTime={post.date} className="text-sm text-ink-muted">
              {formatDate(post.date)}
            </time>
          ) : null}
          <div className="relative mb-8 aspect-[16/9] overflow-hidden rounded-[22px] bg-[#F2F2F0] ring-1 ring-royal/10">
            <Image src={post.image.src} alt={post.image.alt} fill sizes="680px" className="object-contain" />
          </div>
          <div className="space-y-4 text-lg">
            {post.body.map((block, i) =>
              block.type === "p" ? (
                <p key={i}>{block.text}</p>
              ) : (
                <ul key={i} className="list-disc space-y-1 pl-6">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ),
            )}
          </div>
          <div className="mt-7 flex flex-wrap gap-4">
            {post.relatedProductCategory ? <ButtonSecondary href={`/products?category=${post.relatedProductCategory}`}>Browse Safety Products</ButtonSecondary> : null}
            <ButtonSecondary href="/news">All News</ButtonSecondary>
          </div>
        </article>
      </Section>
      <CtaBand />
    </>
  );
}
