import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import type { Section, SectionData } from "@/lib/admin/pageSections";

/* Small helpers to read loosely-typed section data. */
const str = (d: SectionData, k: string, fallback = "") => (typeof d[k] === "string" ? (d[k] as string) : fallback);
const arr = (d: SectionData, k: string): SectionData[] => (Array.isArray(d[k]) ? (d[k] as SectionData[]) : []);
const img = (d: SectionData, k: string) => {
  const v = d[k];
  return v && typeof v === "object" && !Array.isArray(v) ? { src: str(v as SectionData, "src"), alt: str(v as SectionData, "alt") } : { src: "", alt: "" };
};

/** Renders one page section with the site's look. Shared by the public page and the builder preview. */
export function SectionView({ section }: { section: Section }) {
  const d = section.data;
  switch (section.type) {
    case "pageHeader":
      return (
        <section className="bg-gradient-to-br from-royal-deep via-navy to-royal-dark py-14 text-white lg:py-20">
          <div className="container">
            <h1 className="font-heading text-[34px] font-bold leading-tight sm:text-[52px]">{str(d, "heading", "Page")}</h1>
            {str(d, "intro") ? <p className="mt-4 max-w-2xl text-lg text-white/85">{str(d, "intro")}</p> : null}
          </div>
        </section>
      );

    case "text":
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container max-w-prose">
            {str(d, "heading") ? <h2 className="font-heading text-3xl font-bold text-royal-ink">{str(d, "heading")}</h2> : null}
            {str(d, "body")
              .split(/\n{2,}/)
              .filter(Boolean)
              .map((p, i) => (
                <p key={i} className="mt-4 text-[17px] leading-relaxed text-ink-muted">
                  {p}
                </p>
              ))}
          </div>
        </section>
      );

    case "statement":
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container">
            <p className="max-w-3xl font-display text-[26px] font-semibold leading-snug text-royal-ink sm:text-[34px]">{str(d, "statement")}</p>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {arr(d, "highlights").map((h, i) => (
                <li key={i}>
                  <Icon name={str(h, "icon", "award")} size={28} className="text-royal-bright" />
                  <h3 className="mt-3 font-heading text-lg font-bold text-royal-ink">{str(h, "title")}</h3>
                  <p className="mt-1 text-sm text-ink-muted">{str(h, "text")}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );

    case "photoText": {
      const image = img(d, "image");
      const right = str(d, "imageSide") === "right";
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className={`container grid items-center gap-8 lg:grid-cols-2 lg:gap-14 ${right ? "" : ""}`}>
            <div className={`relative aspect-[4/3] overflow-hidden rounded-[20px] bg-surface shadow-card ${right ? "lg:order-2" : ""}`}>
              {image.src ? <Image src={image.src} alt={image.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" /> : null}
            </div>
            <div>
              {str(d, "heading") ? <h2 className="font-heading text-3xl font-bold text-royal-ink">{str(d, "heading")}</h2> : null}
              {str(d, "body")
                .split(/\n{2,}/)
                .filter(Boolean)
                .map((p, i) => (
                  <p key={i} className="mt-4 text-[17px] leading-relaxed text-ink-muted">
                    {p}
                  </p>
                ))}
            </div>
          </div>
        </section>
      );
    }

    case "steps":
      return (
        <section className="bg-mist py-12 lg:py-16">
          <div className="container">
            {str(d, "heading") ? <h2 className="font-heading text-3xl font-bold text-royal-ink">{str(d, "heading")}</h2> : null}
            <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {arr(d, "steps").map((s, i) => (
                <li key={i} className="rounded-card border border-line bg-white p-6">
                  <span className="font-heading text-4xl font-bold text-royal/15">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-2 font-heading text-lg font-bold text-royal-ink">{str(s, "title")}</h3>
                  <p className="mt-2 text-sm text-ink-muted">{str(s, "text")}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );

    case "ctaBand":
      return (
        <section className="bg-gradient-to-r from-royal-deep via-navy to-royal-dark py-12 text-white lg:py-14">
          <div className="container flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-heading text-[26px] font-bold sm:text-[32px]">{str(d, "heading")}</h2>
              {str(d, "text") ? <p className="mt-2 text-white/85">{str(d, "text")}</p> : null}
            </div>
            {str(d, "buttonLabel") ? (
              <Link href={str(d, "buttonHref", "/quote")} className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-white px-6 font-heading font-semibold text-royal-deep hover:bg-royal-tint">
                {str(d, "buttonLabel")} <Icon name="arrowRight" size={18} />
              </Link>
            ) : null}
          </div>
        </section>
      );

    default:
      return (
        <section className="bg-surface py-8">
          <div className="container text-sm text-ink-muted">Unknown section: {section.type}</div>
        </section>
      );
  }
}
