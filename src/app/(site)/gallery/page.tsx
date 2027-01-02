import Image from "next/image";
import { SystemPage } from "@/components/cms/SystemPage";
import { CtaBand, PageHero } from "@/components/shared/sections";
import { albums, galleryIntro } from "@/content/gallery";
import { ensureContent } from "@/server/content/live";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  await ensureContent();
  return pageMetadata({
    title: "Gallery | Nevada Engineering Uganda",
    description: "Photo gallery of Nevada Engineering's welding, steel fabrication, electrical, HVAC and machine installation projects for businesses and homes across Uganda.",
    path: "/gallery",
  });
}

export default async function GalleryPage() {
  await ensureContent();
  return <SystemPage pageKey="gallery" blocks={{ body: <Body /> }} />;
}

/** The built-in album list (one block in the admin page layout). */
function Body() {
  return (
    <>
      <PageHero crumbs={[{ name: "Gallery", path: "/gallery" }]} eyebrow="Our work" title="Gallery" intro={galleryIntro} />
      {albums.map((a) => (
        <section key={a.slug} id={a.slug} aria-labelledby={`album-${a.slug}`} className="bg-white py-12 odd:bg-surface lg:py-16">
          <div className="container">
            <h2 id={`album-${a.slug}`} className="heading-section text-royal-ink">
              {a.title}
            </h2>
            {a.description ? <p className="mt-2 max-w-2xl text-ink-muted">{a.description}</p> : null}
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {a.images.map((im, i) => (
                <li key={`${im.src}-${i}`}>
                  <figure className="overflow-hidden rounded-2xl bg-white shadow-card">
                    <a href={im.src} target="_blank" rel="noreferrer" className="relative block aspect-[4/3]">
                      <Image src={im.src} alt={im.alt} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover transition-transform duration-500 hover:scale-105" />
                    </a>
                    {im.caption ? <figcaption className="px-3 py-2 text-sm text-ink-muted">{im.caption}</figcaption> : null}
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      {!albums.length ? <p className="container py-12 text-ink-muted">No albums yet.</p> : null}
      <CtaBand />
    </>
  );
}
