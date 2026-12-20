import Image from "next/image";
import Link from "next/link";
import { ContactDetails } from "@/components/ContactDetails";
import { CmsForm } from "@/components/cms/CmsForm";
import { SectionShell } from "@/components/cms/SectionShell";
import { Icon } from "@/components/Icon";
import { contact } from "@/content/contact";
import { faqs as siteFaqs } from "@/content/faq";
import { getForm } from "@/content/forms";
import { albums } from "@/content/gallery";
import { news } from "@/content/news";
import { productCategories, products } from "@/content/products";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { team } from "@/content/team";
import { clientLogos, stats as siteStats, testimonials } from "@/content/testimonials";
import { isSystemType, type Page, type Section, type SectionData } from "@/lib/admin/pageSections";
import { childPages, pagePath } from "@/lib/cms/systemPages";

/* Small helpers to read loosely-typed section data. */
const str = (d: SectionData, k: string, fallback = "") => (typeof d[k] === "string" ? (d[k] as string) : fallback);
const num = (d: SectionData, k: string, fallback = 0) => (typeof d[k] === "number" ? (d[k] as number) : Number(d[k]) || fallback);
const bool = (d: SectionData, k: string) => d[k] === true;
const arr = (d: SectionData, k: string): SectionData[] => (Array.isArray(d[k]) ? (d[k] as SectionData[]).filter((x) => x && typeof x === "object") : []);
const strs = (d: SectionData, k: string): string[] => (Array.isArray(d[k]) ? (d[k] as unknown[]).filter((x): x is string => typeof x === "string" && x !== "") : []);
const img = (d: SectionData, k: string) => {
  const v = d[k];
  return v && typeof v === "object" && !Array.isArray(v) ? { src: str(v as SectionData, "src"), alt: str(v as SectionData, "alt") } : { src: "", alt: "" };
};
const paras = (t: string, cls = "mt-4 text-[17px] leading-relaxed text-ink-muted") =>
  t
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((p, i) => (
      <p key={i} className={cls}>
        {p}
      </p>
    ));
/** Only same-site paths, anchors, tel/mailto and https links are rendered as links. */
const safeHref = (h: string) => (/^(\/(?!\/)|#|tel:|mailto:|https:\/\/)/.test(h) ? h : "#");

export type SectionContext = { page?: Page; pages?: Page[]; preview?: boolean };

function Heading({ text, intro, light = false, center = false }: { text: string; intro?: string; light?: boolean; center?: boolean }) {
  if (!text && !intro) return null;
  return (
    <div className={`cms-content mb-8 max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      {text ? <h2 className={`font-heading text-[30px] font-bold leading-tight sm:text-[38px] ${light ? "text-white" : "text-royal-ink"}`}>{text}</h2> : null}
      {intro ? <p className={`mt-3 text-[17px] ${light ? "text-white/85" : "text-ink-muted"}`}>{intro}</p> : null}
    </div>
  );
}

function MoreButton({ d }: { d: SectionData }) {
  const label = str(d, "buttonLabel");
  if (!label) return null;
  return (
    <div className="cms-buttons mt-8 flex">
      <Link href={safeHref(str(d, "buttonHref", "/"))} className="cms-btn inline-flex h-12 items-center gap-2 rounded-full bg-accent px-6 font-heading font-semibold text-white hover:bg-accent-hover">
        {label} <Icon name="arrowRight" size={18} />
      </Link>
    </div>
  );
}

function videoEmbed(url: string): { kind: "iframe" | "file"; src: string } | null {
  const u = url.trim();
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${yt[1]}` };
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return { kind: "iframe", src: `https://player.vimeo.com/video/${vm[1]}` };
  if (/^(\/|https:\/\/)[^\s"'<>]+\.(mp4|webm)(\?.*)?$/i.test(u)) return { kind: "file", src: u };
  return null;
}

/** The section's own markup (template look). Design overrides are applied by SectionShell. */
function SectionBody({ section, ctx }: { section: Section; ctx: SectionContext }) {
  const d = section.data;
  switch (section.type) {
    case "hero": {
      const image = img(d, "image");
      const centered = str(d, "layout") === "centered";
      return (
        <section className="relative overflow-hidden bg-gradient-to-br from-royal-deep via-royal-deep to-royal-dark py-16 text-white lg:py-24">
          {centered && image.src ? (
            <>
              <Image src={image.src} alt="" aria-hidden fill sizes="100vw" className="cms-default-bg -z-10 object-cover opacity-30" />
            </>
          ) : null}
          <div className={`container grid items-center gap-10 ${centered || !image.src ? "" : "lg:grid-cols-[1.05fr_0.95fr]"}`}>
            <div className={`cms-content ${centered ? "mx-auto max-w-3xl text-center" : ""}`}>
              {str(d, "eyebrow") ? <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-royal-sky">{str(d, "eyebrow")}</p> : null}
              <h1 className="mt-4 font-heading text-[40px] font-bold leading-[1.05] sm:text-[56px] xl:text-[64px]">
                {str(d, "heading")} {str(d, "highlight") ? <span className="text-royal-sky">{str(d, "highlight")}</span> : null}
              </h1>
              {str(d, "text") ? <p className="mt-5 max-w-xl text-lg text-white/85">{str(d, "text")}</p> : null}
              <div className={`cms-buttons mt-8 flex flex-wrap gap-3 ${centered ? "justify-center" : ""}`}>
                {str(d, "primaryLabel") ? (
                  <Link href={safeHref(str(d, "primaryHref", "/quote"))} className="cms-btn inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 font-heading font-semibold uppercase text-white shadow-lg hover:bg-accent-hover">
                    {str(d, "primaryLabel")} <Icon name="arrowRight" size={18} />
                  </Link>
                ) : null}
                {str(d, "secondaryLabel") ? (
                  <Link href={safeHref(str(d, "secondaryHref", "/"))} className="inline-flex h-12 items-center rounded-full border-[1.5px] border-white px-7 font-heading font-semibold uppercase text-white hover:bg-white hover:text-royal-deep">
                    {str(d, "secondaryLabel")}
                  </Link>
                ) : null}
              </div>
            </div>
            {!centered && image.src ? (
              <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] shadow-2xl ring-1 ring-white/10">
                <Image src={image.src} alt={image.alt} fill priority={!ctx.preview} sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
              </div>
            ) : null}
          </div>
        </section>
      );
    }

    case "pageHeader":
      return (
        <section className="bg-gradient-to-br from-royal-deep via-navy to-royal-dark py-14 text-white lg:py-20">
          <div className="container">
            <div className="cms-content">
              <h1 className="font-heading text-[34px] font-bold leading-tight sm:text-[52px]">{str(d, "heading", "Page")}</h1>
              {str(d, "intro") ? <p className="mt-4 max-w-2xl text-lg text-white/85">{str(d, "intro")}</p> : null}
            </div>
          </div>
        </section>
      );

    case "text":
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container">
            <div className="cms-content max-w-prose">
              {str(d, "heading") ? <h2 className="font-heading text-3xl font-bold text-royal-ink">{str(d, "heading")}</h2> : null}
              {paras(str(d, "body"))}
            </div>
          </div>
        </section>
      );

    case "statement":
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container">
            <p className="cms-content max-w-3xl font-display text-[26px] font-semibold leading-snug text-royal-ink sm:text-[34px]">{str(d, "statement")}</p>
            <ul className="cms-grid mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" style={{ ["--cols-default" as string]: 4 }}>
              {arr(d, "highlights").map((h, i) => (
                <li key={i} className="cms-card">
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
      const right = str(d, "imageSide") === "right" || section.design?.layout?.imageSide === "right";
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
            <div className={`relative aspect-[4/3] overflow-hidden rounded-[20px] bg-surface shadow-card ${right ? "lg:order-2" : ""}`}>
              {image.src ? <Image src={image.src} alt={image.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" /> : null}
            </div>
            <div className="cms-content">
              {str(d, "eyebrow") ? <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-royal-bright">{str(d, "eyebrow")}</p> : null}
              {str(d, "heading") ? <h2 className="mt-1 font-heading text-3xl font-bold text-royal-ink">{str(d, "heading")}</h2> : null}
              {paras(str(d, "body"))}
              <MoreButton d={d} />
            </div>
          </div>
        </section>
      );
    }

    case "featureCards":
      return (
        <section className="bg-mist py-12 lg:py-16">
          <div className="container">
            <Heading text={str(d, "heading")} intro={str(d, "intro")} />
            <ul className="cms-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3" style={{ ["--cols-default" as string]: 3 }}>
              {arr(d, "cards").map((c, i) => (
                <li key={i} className="cms-card rounded-[20px] border border-line bg-white p-7 shadow-card">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-royal-light via-royal-bright to-royal-dark text-white">
                    <Icon name={str(c, "icon", "award")} size={22} />
                  </span>
                  <h3 className="mt-4 font-heading text-xl font-bold text-royal-ink">{str(c, "title")}</h3>
                  <p className="mt-2 text-ink-muted">{str(c, "text")}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );

    case "steps":
      return (
        <section className="bg-mist py-12 lg:py-16">
          <div className="container">
            {str(d, "heading") ? <h2 className="cms-content font-heading text-3xl font-bold text-royal-ink">{str(d, "heading")}</h2> : null}
            <ol className="cms-grid mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" style={{ ["--cols-default" as string]: 4 }}>
              {arr(d, "steps").map((s, i) => (
                <li key={i} className="cms-card rounded-card border border-line bg-white p-6">
                  <span className="font-heading text-4xl font-bold text-royal/15">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-2 font-heading text-lg font-bold text-royal-ink">{str(s, "title")}</h3>
                  <p className="mt-2 text-sm text-ink-muted">{str(s, "text")}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );

    case "timeline":
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container max-w-4xl">
            <Heading text={str(d, "heading")} />
            <ol className="relative border-l-2 border-royal/20 pl-8">
              {arr(d, "items").map((it, i) => (
                <li key={i} className="cms-card relative mb-8 last:mb-0">
                  <span className="absolute -left-[42px] top-1 inline-flex h-5 w-5 rounded-full border-4 border-white bg-royal-bright shadow" />
                  <p className="font-heading text-sm font-bold uppercase tracking-wider text-royal-bright">{str(it, "year")}</p>
                  <h3 className="mt-1 font-heading text-xl font-bold text-royal-ink">{str(it, "title")}</h3>
                  <p className="mt-1 text-ink-muted">{str(it, "text")}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );

    case "video": {
      const v = videoEmbed(str(d, "url"));
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container max-w-5xl">
            <Heading text={str(d, "heading")} center />
            <div className="relative aspect-video overflow-hidden rounded-[20px] bg-royal-deep shadow-card">
              {v?.kind === "iframe" ? (
                <iframe src={v.src} title={str(d, "heading", "Video")} loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full border-0" />
              ) : v?.kind === "file" ? (
                <video src={v.src} controls preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-white/70">Add a YouTube, Vimeo or .mp4 link to show a video here.</p>
              )}
            </div>
            {str(d, "caption") ? <p className="mt-3 text-center text-sm text-ink-muted">{str(d, "caption")}</p> : null}
          </div>
        </section>
      );
    }

    case "gallery": {
      const own = arr(d, "images").map((i) => ({ src: str(i, "src"), alt: str(i, "alt"), caption: str(i, "caption") })).filter((i) => i.src);
      const album = albums.find((a) => a.slug === str(d, "album"));
      const images = own.length ? own : (album?.images ?? []);
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container">
            <Heading text={str(d, "heading")} />
            <ul className="cms-grid grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3" style={{ ["--cols-default" as string]: 3 }}>
              {images.map((im, i) => (
                <li key={i} className="cms-card">
                  <figure className="overflow-hidden rounded-2xl bg-surface">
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
      );
    }

    case "quoteBlock":
      return (
        <section className="bg-mist py-12 lg:py-16">
          <figure className="container cms-content max-w-3xl text-center">
            <Icon name="quote" size={40} className="mx-auto text-royal-bright" />
            <blockquote className="mt-4 font-display text-[24px] font-semibold leading-snug text-royal-ink sm:text-[30px]">“{str(d, "quote")}”</blockquote>
            {str(d, "author") ? <figcaption className="mt-4 font-semibold text-ink-muted">— {str(d, "author")}</figcaption> : null}
          </figure>
        </section>
      );

    case "servicesGrid": {
      const only = strs(d, "only");
      let list = only.length ? services.filter((s) => only.includes(s.slug)) : services;
      if (num(d, "limit") > 0) list = list.slice(0, num(d, "limit"));
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container">
            <Heading text={str(d, "heading")} intro={str(d, "intro")} />
            <ul className="cms-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3" style={{ ["--cols-default" as string]: 3 }}>
              {list.map((s) => (
                <li key={s.slug} className="cms-card group overflow-hidden rounded-[20px] border border-line bg-white shadow-card">
                  <Link href={`/services/${s.slug}`} className="block">
                    <div className="relative aspect-[16/10] bg-surface">{s.image?.src ? <Image src={s.image.src} alt={s.image.alt} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" /> : null}</div>
                    <div className="p-6">
                      <h3 className="font-heading text-xl font-bold text-royal-ink group-hover:text-royal-bright">{s.title}</h3>
                      <p className="mt-2 text-sm text-ink-muted">{s.summary}</p>
                      <span className="cms-link mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent-text">
                        Learn more <Icon name="arrowRight" size={14} />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <MoreButton d={d} />
          </div>
        </section>
      );
    }

    case "projectsGrid": {
      let list = bool(d, "featuredOnly") ? projects.filter((p) => p.featured) : projects;
      if (!list.length) list = projects;
      if (num(d, "limit") > 0) list = list.slice(0, num(d, "limit"));
      return (
        <section className="bg-gradient-to-b from-white to-surface py-12 lg:py-16">
          <div className="container">
            <Heading text={str(d, "heading")} intro={str(d, "intro")} />
            <ul className="cms-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3" style={{ ["--cols-default" as string]: 3 }}>
              {list.map((p) => (
                <li key={p.slug} className="cms-card group overflow-hidden rounded-[20px] border border-line bg-white shadow-card">
                  <Link href={`/projects/${p.slug}`} className="block">
                    <div className="relative aspect-[4/3] bg-surface">{p.images[0] ? <Image src={p.images[0].src} alt={p.images[0].alt} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" /> : null}</div>
                    <div className="p-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-royal-bright">{p.location}</p>
                      <h3 className="mt-1 font-heading text-lg font-bold text-royal-ink group-hover:text-royal-bright">{p.title}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{p.scope}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <MoreButton d={d} />
          </div>
        </section>
      );
    }

    case "productsGrid": {
      const cat = str(d, "category");
      const limit = num(d, "limit");
      const items = cat
        ? products.filter((p) => p.category === cat).map((p) => ({ key: p.slug, title: p.name, text: p.description, image: p.image, href: `/products?category=${cat}` }))
        : productCategories.map((c) => ({ key: c.slug, title: c.name, text: c.tagline || c.description, image: c.image, href: `/products?category=${c.slug}` }));
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container">
            <Heading text={str(d, "heading")} intro={str(d, "intro")} />
            <ul className="cms-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3" style={{ ["--cols-default" as string]: 3 }}>
              {(limit > 0 ? items.slice(0, limit) : items).map((p) => (
                <li key={p.key} className="cms-card overflow-hidden rounded-[20px] border border-line bg-white shadow-card">
                  <Link href={p.href} className="group block">
                    <div className="relative aspect-[4/3] bg-surface">{p.image?.src ? <Image src={p.image.src} alt={p.image.alt} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" /> : null}</div>
                    <div className="p-5">
                      <h3 className="font-heading text-lg font-bold text-royal-ink group-hover:text-royal-bright">{p.title}</h3>
                      <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{p.text}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <MoreButton d={d} />
          </div>
        </section>
      );
    }

    case "newsPreview": {
      const list = news.slice(0, Math.max(1, num(d, "limit", 3)));
      return (
        <section className="bg-surface py-12 lg:py-16">
          <div className="container">
            <Heading text={str(d, "heading")} />
            <ul className="cms-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3" style={{ ["--cols-default" as string]: 3 }}>
              {list.map((n) => (
                <li key={n.slug} className="cms-card overflow-hidden rounded-[20px] border border-line bg-white shadow-card">
                  <Link href={`/news/${n.slug}`} className="group block">
                    <div className="relative aspect-[16/10] bg-surface">{n.image?.src ? <Image src={n.image.src} alt={n.image.alt} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" /> : null}</div>
                    <div className="p-5">
                      {n.date ? <p className="text-xs font-semibold text-royal-bright">{new Date(n.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p> : null}
                      <h3 className="mt-1 font-heading text-lg font-bold text-royal-ink group-hover:text-royal-bright">{n.title}</h3>
                      <p className="mt-1 line-clamp-3 text-sm text-ink-muted">{n.excerpt}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
            <MoreButton d={d} />
          </div>
        </section>
      );
    }

    case "teamGrid":
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container">
            <Heading text={str(d, "heading")} intro={str(d, "intro")} center />
            <ul className="cms-grid grid gap-8 sm:grid-cols-2 lg:grid-cols-3" style={{ ["--cols-default" as string]: 3 }}>
              {team.map((m) => (
                <li key={m.slug} className="cms-card text-center">
                  <Link href={`/team/${m.slug}`} className="group block">
                    <div className="relative mx-auto aspect-square w-44 overflow-hidden rounded-full bg-surface ring-4 ring-royal-tint">
                      {m.photo?.src ? <Image src={m.photo.src} alt={m.photo.alt} fill sizes="176px" className="object-cover" /> : null}
                    </div>
                    <h3 className="mt-4 font-heading text-xl font-bold text-royal-ink group-hover:text-royal-bright">{m.name}</h3>
                    <p className="text-sm font-semibold text-royal-bright">{m.title}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );

    case "testimonials": {
      const list = testimonials.slice(0, Math.max(1, num(d, "limit", 3)));
      return (
        <section className="bg-mist py-12 lg:py-16">
          <div className="container">
            <Heading text={str(d, "heading")} center />
            <ul className="cms-grid grid gap-6 md:grid-cols-3" style={{ ["--cols-default" as string]: 3 }}>
              {list.map((t, i) => (
                <li key={i} className="cms-card flex flex-col rounded-[20px] border border-line bg-white p-7 shadow-card">
                  <p aria-label={`${t.rating} out of 5 stars`} className="text-[#F5B301]">
                    {"★".repeat(t.rating)}
                    <span className="text-line">{"★".repeat(5 - t.rating)}</span>
                  </p>
                  <blockquote className="mt-3 flex-1 text-ink">“{t.quote}”</blockquote>
                  <p className="mt-4 font-heading font-bold text-royal-ink">{t.name}</p>
                  <p className="text-sm text-ink-muted">{[t.role, t.company].filter(Boolean).join(", ")}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );
    }

    case "stats": {
      const items = bool(d, "useSiteStats") ? siteStats.map((s) => ({ value: s.value, label: s.label })) : arr(d, "items").map((s) => ({ value: str(s, "value"), label: str(s, "label") }));
      return (
        <section className="bg-gradient-to-r from-royal-deep via-navy to-royal-dark py-12 text-white lg:py-14">
          <div className="container">
            <Heading text={str(d, "heading")} light center />
            <ul className="cms-grid grid grid-cols-2 gap-6 text-center lg:grid-cols-4" style={{ ["--cols-default" as string]: Math.min(4, Math.max(1, items.length)) }}>
              {items.map((s, i) => (
                <li key={i} className="cms-card">
                  <p className="font-heading text-[40px] font-bold leading-none text-white sm:text-[52px]">{s.value}</p>
                  <p className="mt-2 text-white/80">{s.label}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );
    }

    case "partners": {
      const logos = bool(d, "useClientLogos") ? clientLogos : arr(d, "logos").map((l) => ({ name: str(l, "name"), src: str(l, "src") })).filter((l) => l.src);
      return (
        <section className="bg-white py-10 lg:py-12">
          <div className="container">
            {str(d, "heading") ? <p className="cms-content mb-6 text-center text-sm font-semibold uppercase tracking-[0.16em] text-ink-muted">{str(d, "heading")}</p> : null}
            <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
              {logos.map((l, i) => (
                <li key={i} className="cms-card relative h-14 w-36 opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0">
                  <Image src={l.src} alt={l.name} fill sizes="144px" className="object-contain" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      );
    }

    case "faq": {
      const cat = str(d, "category");
      const list = bool(d, "useSiteFaqs") ? siteFaqs.filter((f) => !cat || f.category === cat) : arr(d, "items").map((f) => ({ q: str(f, "q"), a: str(f, "a") }));
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container max-w-3xl">
            <Heading text={str(d, "heading")} center />
            <div className="divide-y divide-line rounded-[20px] border border-line bg-white">
              {list.map((f, i) => (
                <details key={i} className="cms-card group p-5 open:bg-surface/60">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-lg font-bold text-royal-ink">
                    <span>{f.q}</span>
                    <Icon name="chevronDown" size={20} className="shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-ink-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      );
    }

    case "ctaBand":
      return (
        <section className="bg-gradient-to-r from-royal-deep via-navy to-royal-dark py-12 text-white lg:py-14">
          <div className="container flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="cms-content">
              <h2 className="font-heading text-[26px] font-bold sm:text-[32px]">{str(d, "heading")}</h2>
              {str(d, "text") ? <p className="mt-2 text-white/85">{str(d, "text")}</p> : null}
            </div>
            {str(d, "buttonLabel") ? (
              <div className="cms-buttons flex">
                <Link href={safeHref(str(d, "buttonHref", "/quote"))} className="cms-btn inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-white px-6 font-heading font-semibold text-royal-deep hover:bg-royal-tint">
                  {str(d, "buttonLabel")} <Icon name="arrowRight" size={18} />
                </Link>
              </div>
            ) : null}
          </div>
        </section>
      );

    case "contactInfo":
      return (
        <section className="bg-surface py-12 lg:py-16">
          <div className={`container grid gap-10 ${d.showMap !== false ? "lg:grid-cols-2" : "max-w-3xl"}`}>
            <div>
              <Heading text={str(d, "heading")} intro={str(d, "intro")} />
              <ContactDetails compact showHours={d.showHours !== false} />
            </div>
            {d.showMap !== false ? (
              <iframe title={`Map showing ${contact.location.short}`} src={contact.location.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="min-h-[360px] w-full rounded-[20px] border-0" />
            ) : null}
          </div>
        </section>
      );

    case "form": {
      const form = getForm(str(d, "formKey", "contact"));
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container max-w-3xl">
            <Heading text={str(d, "heading")} intro={str(d, "intro")} />
            {form && form.active ? <CmsForm form={form} /> : <p className="rounded-xl bg-surface p-4 text-ink-muted">This form is not available right now.</p>}
          </div>
        </section>
      );
    }

    case "map":
      return (
        <section className="bg-white">
          {str(d, "heading") ? <h2 className="sr-only">{str(d, "heading")}</h2> : null}
          <iframe title={`Map showing ${contact.location.short}`} src={contact.location.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-[420px] w-full border-0" />
        </section>
      );

    case "linkList": {
      const pages = ctx.pages ?? [];
      const kids =
        bool(d, "useChildPages") && ctx.page
          ? childPages(ctx.page.kind === "system" ? `sys:${ctx.page.systemKey}` : ctx.page.id, pages)
              .filter((p) => p.status === "published")
              .map((p) => ({ label: p.live?.title ?? p.title, href: pagePath(p, pages), text: p.live?.seo.description ?? "" }))
          : [];
      const links = kids.length ? kids : arr(d, "links").map((l) => ({ label: str(l, "label"), href: str(l, "href"), text: str(l, "text") }));
      return (
        <section className="bg-white py-12 lg:py-16">
          <div className="container">
            <Heading text={str(d, "heading")} />
            <ul className="cms-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-3" style={{ ["--cols-default" as string]: 3 }}>
              {links.map((l, i) => (
                <li key={i} className="cms-card">
                  <Link href={safeHref(l.href)} className="group flex h-full items-start justify-between gap-3 rounded-2xl border border-line bg-white p-5 hover:border-royal-bright">
                    <span>
                      <span className="font-heading text-lg font-bold text-royal-ink group-hover:text-royal-bright">{l.label}</span>
                      {l.text ? <span className="mt-1 block text-sm text-ink-muted">{l.text}</span> : null}
                    </span>
                    <Icon name="arrowRight" size={18} className="mt-1 shrink-0 text-royal-bright" />
                  </Link>
                </li>
              ))}
              {!links.length && ctx.preview ? <li className="text-sm text-ink-muted">No child pages yet — add pages with this page as their parent, or turn off “use child pages” and add links.</li> : null}
            </ul>
          </div>
        </section>
      );
    }

    default:
      return ctx.preview ? (
        <section className="bg-surface py-8">
          <div className="container text-sm text-ink-muted">Unknown section: {section.type}</div>
        </section>
      ) : null;
  }
}

/** One section with its design applied. Hidden sections render nothing (publicly). */
export function SectionView({ section, ctx = {}, system }: { section: Section; ctx?: SectionContext; system?: React.ReactNode }) {
  if (section.hidden && !ctx.preview) return null;
  const body = isSystemType(section.type) ? system ?? null : <SectionBody section={section} ctx={ctx} />;
  if (body === null) return null;
  return (
    <SectionShell design={section.design} id={`s-${section.id}`}>
      {body}
    </SectionShell>
  );
}
