import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { news, type NewsPost } from "@/content/news";
import { productCategories } from "@/content/products";
import { services } from "@/content/services";
import { whatsappLink } from "@/lib/config";
import { formatDate } from "@/lib/format";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { ensureContent } from "@/lib/liveContent";
import { SystemPage } from "@/components/cms/SystemPage";

/**
 * NEWS — magazine layout (from the "SportNow" news template), keeping the site's standard article
 * cards and royal palette: lead story + two stacked side stories → "Latest Articles" card grid with
 * a sidebar (most read, enquiry box, PPE promo) → horizontal "Explore Our Services" strip →
 * navy promo band with fact tiles.
 */

export const metadata = pageMetadata({
  title: "News & Updates | Nevada Engineering Uganda",
  description:
    "News, safety tips and updates from Nevada Engineering, including guidance on PPE, construction site safety equipment and choosing the right safety boots.",
  path: "/news",
});

const TAG = "Workplace Safety";

function readMinutes(post: NewsPost) {
  const words = post.body
    .map((b) => (b.type === "p" ? b.text : b.items.join(" ")))
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

function Meta({ post, onDark = false }: { post: NewsPost; onDark?: boolean }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 text-sm ${onDark ? "text-white/75" : "text-ink-muted"}`}>
      {post.date ? <time dateTime={post.date}>{formatDate(post.date)}</time> : null}
      {post.date ? <span aria-hidden="true">•</span> : null}
      <span>{readMinutes(post)} min read</span>
    </p>
  );
}

function Chip({ children, tone = "bright" }: { children: ReactNode; tone?: "bright" | "glass" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
        tone === "bright" ? "bg-royal-bright text-white" : "bg-white/15 text-white backdrop-blur"
      }`}
    >
      {children}
    </span>
  );
}

/** Standard article card (unchanged design from the previous /news page). */
function ArticleCard({ post }: { post: NewsPost }) {
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-[22px] border border-royal/10 bg-white shadow-[0_12px_32px_rgba(10,31,107,0.10)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(10,31,107,0.18)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-surface">
        <Image src={post.image.src} alt={post.image.alt} fill sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-royal-deep/60 to-transparent" />
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-royal-bright px-3 py-1 text-xs font-semibold text-white">
          <Icon name="shield" size={13} /> {TAG}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        {post.date ? <time dateTime={post.date} className="text-sm text-ink-muted">{formatDate(post.date)}</time> : null}
        <h3 className="font-heading text-2xl font-bold leading-tight text-royal-ink group-hover:text-royal-bright">{post.title}</h3>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink-muted">{post.excerpt}</p>
        <span className="mt-5 inline-flex items-center gap-2 border-t border-royal/10 pt-4 font-heading font-semibold text-royal-bright">
          Read Article <Icon name="arrowRight" size={16} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
      <Link href={`/news/${post.slug}`} aria-label={`Read: ${post.title}`} className="absolute inset-0 z-[1] rounded-[22px]" />
    </article>
  );
}

export default async function NewsPage() {
  await ensureContent();
  return <SystemPage pageKey="news" blocks={{ body: <Body /> }} />;
}

/** The built-in page content (one block in the admin page layout). */
function Body() {
  const [lead, ...others] = news;
  const side = others.slice(0, 2);
  const ppe = productCategories.find((c) => c.slug === "ppe");

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "News", path: "/news" }])} />

      {/* ───────── 1. LEAD STORIES ───────── */}
      <section aria-labelledby="news-h1" className="bg-surface pb-10 pt-8 lg:pb-10 lg:pt-10">
        <div className="container">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <nav aria-label="Breadcrumb" className="mb-3 text-sm text-ink-muted">
                <ol className="flex items-center gap-2">
                  <li>
                    <Link href="/" className="hover:text-royal hover:underline">
                      Home
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="font-semibold text-royal">
                    News
                  </li>
                </ol>
              </nav>
              <h1 id="news-h1" className="font-heading text-[2.6rem] md:text-6xl xl:text-7xl font-bold leading-tight text-royal-ink">
                News &amp; Updates
              </h1>
            </div>
            <p className="max-w-md text-ink-muted">Workplace safety tips, product guidance and updates from the Nevada Engineering team.</p>
          </div>

          {!lead ? (
            <div className="rounded-[22px] bg-white p-10 text-center shadow-card">
              <p className="font-heading text-h3 font-semibold text-royal-ink">Updates coming soon</p>
              <p className="mt-2 text-ink-muted">Check back for news, project updates and safety tips.</p>
            </div>
          ) : (
            <div className={`grid gap-5 ${side.length ? "lg:grid-cols-[1.45fr_1fr]" : ""}`}>
              {/* Lead story */}
              <article className="group relative isolate flex min-h-[380px] overflow-hidden rounded-[22px] bg-royal-deep text-white shadow-header lg:min-h-[460px]">
                <Image src={lead.image.src} alt={lead.image.alt} fill priority sizes="(min-width: 1024px) 700px, 100vw" className="-z-20 object-cover transition-transform duration-700 group-hover:scale-105" />
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-royal-deep via-royal-deep/70 to-royal-deep/10" />
                <div className="mt-auto p-6 sm:p-8">
                  <div className="flex flex-wrap gap-2">
                    <Chip>{TAG}</Chip>
                    <Chip tone="glass">Latest</Chip>
                  </div>
                  <h2 className="mt-4 max-w-2xl font-heading text-4xl md:text-5xl xl:text-6xl font-bold leading-[1.1]">{lead.title}</h2>
                  <p className="mt-3 max-w-xl text-white/85">{lead.excerpt}</p>
                  <div className="mt-5">
                    <Meta post={lead} onDark />
                  </div>
                </div>
                <Link href={`/news/${lead.slug}`} aria-label={`Read: ${lead.title}`} className="absolute inset-0 z-[1] rounded-[22px]" />
              </article>

              {/* Side stories */}
              {side.length ? (
                <div className="grid gap-5">
                  {side.map((post) => (
                    <article key={post.slug} className="group relative isolate flex min-h-[220px] overflow-hidden rounded-[22px] bg-royal-deep text-white shadow-card">
                      <Image src={post.image.src} alt={post.image.alt} fill sizes="(min-width: 1024px) 480px, 100vw" className="-z-20 object-cover transition-transform duration-700 group-hover:scale-105" />
                      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-royal-deep via-royal-deep/60 to-transparent" />
                      <div className="mt-auto p-6">
                        <Chip>{TAG}</Chip>
                        <h2 className="mt-3 font-heading text-2xl font-bold leading-tight">{post.title}</h2>
                        <div className="mt-2">
                          <Meta post={post} onDark />
                        </div>
                      </div>
                      <Link href={`/news/${post.slug}`} aria-label={`Read: ${post.title}`} className="absolute inset-0 z-[1] rounded-[22px]" />
                    </article>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </section>

      {/* ───────── 2. LATEST ARTICLES + SIDEBAR ───────── */}
      {lead ? (
        <section aria-labelledby="articles-heading" className="bg-white py-10 lg:py-12">
          <div className="container">
            <h2 id="articles-heading" className="font-heading text-3xl md:text-4xl font-bold text-royal-ink leading-[1.1]">
              Latest Articles
            </h2>
            <p className="mt-1 text-sm text-ink-muted">Tips, guides and updates from our team</p>

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
              <ul className="grid gap-6 sm:grid-cols-2">
                {news.map((post) => (
                  <li key={post.slug} className="flex">
                    <ArticleCard post={post} />
                  </li>
                ))}
              </ul>

              <aside aria-label="More from Nevada" className="flex flex-col gap-6">
                {/* Most read */}
                <section aria-labelledby="most-read-heading" className="rounded-[22px] border border-royal/10 bg-white p-6 shadow-card">
                  <h3 id="most-read-heading" className="font-heading text-xl font-bold text-royal-ink">
                    Most Read
                  </h3>
                  <ol className="mt-4 space-y-4">
                    {news.slice(0, 5).map((post, i) => (
                      <li key={post.slug} className="flex gap-3">
                        <span aria-hidden="true" className="font-heading text-xl font-bold leading-none text-royal/25">
                          {i + 1}
                        </span>
                        <span>
                          <Link href={`/news/${post.slug}`} className="font-heading font-semibold leading-snug text-royal-ink hover:text-royal-bright hover:underline">
                            {post.title}
                          </Link>
                          <span className="mt-0.5 block text-xs text-ink-muted">{readMinutes(post)} min read</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>

                {/* Enquiry box */}
                <section aria-labelledby="enquiry-heading" className="rounded-[22px] bg-gradient-to-br from-royal-deep to-navy p-6 text-white shadow-card">
                  <h3 id="enquiry-heading" className="font-heading text-xl font-bold">
                    Need safety supplies?
                  </h3>
                  <p className="mt-1 text-sm text-white/80">Individual and bulk PPE orders. Tell us what you need and we&apos;ll send a quotation.</p>
                  <div className="mt-5 flex flex-col gap-3">
                    <Link
                      href="/quote?service=general-ppe-and-safety-supplies"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 font-heading text-sm font-semibold text-royal-deep hover:bg-royal-tint"
                    >
                      Request a Quote <Icon name="arrowRight" size={16} />
                    </Link>
                    <a
                      href={whatsappLink("Hello Nevada Engineering, I would like a quotation for PPE and safety supplies.")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-whatsapp px-5 font-heading text-sm font-semibold text-white hover:bg-whatsapp-hover"
                    >
                      <Icon name="whatsapp" size={16} /> WhatsApp Us<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </div>
                </section>

                {/* PPE promo */}
                {ppe ? (
                  <Link href={`/products?category=${ppe.slug}`} className="group relative block overflow-hidden rounded-[22px] border border-royal/10 bg-surface p-6 shadow-card">
                    <span className="block text-center text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">From our catalogue</span>
                    <span className="relative mx-auto mt-3 block aspect-square w-40">
                      <Image src="/images/products/ppe/safety-helmet-cutout.png" alt="" fill sizes="160px" className="object-contain transition-transform duration-500 group-hover:scale-105" />
                    </span>
                    <span className="mt-3 block text-center font-heading text-lg font-bold text-royal-ink group-hover:text-royal-bright">Browse {ppe.name}</span>
                  </Link>
                ) : null}
              </aside>
            </div>
          </div>
        </section>
      ) : null}

      {/* ───────── 3. EXPLORE SERVICES STRIP ───────── */}
      <section aria-labelledby="explore-heading" className="bg-surface py-10 lg:py-10">
        <div className="container">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="explore-heading" className="font-heading text-3xl md:text-4xl font-bold text-royal-ink leading-[1.1]">
                Explore Our Services
              </h2>
              <p className="mt-1 text-sm text-ink-muted">Swipe to see what our team can do for you</p>
            </div>
            <Link href="/services" className="hidden shrink-0 items-center gap-2 font-heading font-semibold text-royal-bright hover:underline sm:inline-flex">
              All services <Icon name="arrowRight" size={16} />
            </Link>
          </div>
          <ul className="-mx-4 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 [scrollbar-width:thin] sm:-mx-6 sm:px-6">
            {services.map((s) => (
              <li key={s.slug} className="w-[280px] shrink-0 snap-start sm:w-[300px]">
                <Link href={`/services/${s.slug}`} className="group relative isolate flex aspect-[16/10] overflow-hidden rounded-[18px] bg-royal-deep text-white shadow-card">
                  <Image src={s.image.src} alt="" fill sizes="300px" className="-z-20 object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-royal-deep/90 via-royal-deep/30 to-transparent" />
                  <span aria-hidden="true" className="absolute left-1/2 top-[38%] inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-royal-bright shadow-card transition-transform group-hover:scale-110">
                    <Icon name={s.icon} size={22} />
                  </span>
                  <span className="mt-auto p-4">
                    <span className="block font-heading font-bold leading-tight">{s.shortTitle}</span>
                    <span className="mt-0.5 block text-xs text-white/75">View service</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── 4. PROMO BAND ───────── */}
      <section aria-labelledby="news-cta" className="bg-surface pb-10 lg:pb-12">
        <div className="container">
          <div className="relative isolate grid gap-8 overflow-hidden rounded-[26px] bg-gradient-to-br from-royal-ink via-royal-deep to-navy p-8 text-white shadow-header sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:p-14">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-1/3 -z-10 w-1/2 opacity-20 [background:repeating-linear-gradient(115deg,transparent_0_28px,rgba(125,180,255,.35)_28px_30px)]"
            />
            <div>
              <span className="inline-flex rounded-full bg-royal-bright px-3 py-1 text-xs font-semibold uppercase tracking-wider">Supplies</span>
              <h2 id="news-cta" className="mt-4 font-heading text-4xl md:text-5xl xl:text-6xl font-bold leading-tight">
                Equip your team with
                <br />
                reliable safety products.
              </h2>
              <p className="mt-3 max-w-md text-white/80">Individual and bulk orders for construction sites, factories, warehouses and institutions.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/quote" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 font-heading text-sm font-semibold text-royal-deep hover:bg-royal-tint">
                  Request a Quote
                </Link>
                <Link href="/products" className="inline-flex h-11 items-center gap-2 rounded-full border border-white/50 px-6 font-heading text-sm font-semibold text-white hover:bg-white/10">
                  See products
                </Link>
              </div>
            </div>
            <ul className="grid grid-cols-2 gap-4">
              <li className="rounded-[16px] border border-white/15 bg-white/5 p-5">
                <span className="block font-heading text-[34px] font-bold leading-none">{services.length}</span>
                <span className="mt-2 block text-sm text-white/75">Engineering services</span>
              </li>
              <li className="rounded-[16px] border border-white/15 bg-white/5 p-5">
                <span className="block font-heading text-[34px] font-bold leading-none">{productCategories.length}</span>
                <span className="mt-2 block text-sm text-white/75">Product categories</span>
              </li>
              <li className="col-span-2 rounded-[16px] border border-white/15 bg-white/5 p-5">
                <span className="block text-sm text-white/75">Serving teams in</span>
                <span className="mt-1 block font-heading font-bold uppercase tracking-wide">Construction · Manufacturing · NGOs · Institutions</span>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
