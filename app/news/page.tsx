import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { news } from "@/content/news";
import { formatDate } from "@/lib/format";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

/**
 * NEWS — layout from the "NovaMotion · Industrial B2B" template, in the royal palette:
 * diagonal hero (dark panel + photo with bright slash) → "Stay Informed" feature band →
 * featured-article split band → article cards (image + tag + title + excerpt) →
 * "Safety Resources" split band with link list → photo CTA banner.
 */

export const metadata = pageMetadata({
  title: "News & Updates | Nevada Engineering Uganda",
  description:
    "News, safety tips and updates from Nevada Engineering, including guidance on PPE, construction site safety equipment and choosing the right safety boots.",
  path: "/news",
});

const topics = [
  { icon: "shield", title: "Workplace Safety", text: "Practical PPE and site-safety guidance." },
  { icon: "box", title: "Product Guides", text: "Choosing the right equipment and supplies." },
  { icon: "factory", title: "Company Updates", text: "Projects, services and news from our team." },
];

const resources = [
  { icon: "shield", label: "Browse PPE & safety products", href: "/products?category=ppe" },
  { icon: "layers", label: "PPE & Safety Supplies service", href: "/services/general-ppe-and-safety-supplies" },
  { icon: "design", label: "Request a bulk PPE quotation", href: "/quote?service=general-ppe-and-safety-supplies" },
  { icon: "headset", label: "Talk to our team", href: "/contact" },
];

export default function NewsPage() {
  const [featured, ...rest] = news;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "News", path: "/news" }])} />

      {/* ───────── HERO (diagonal) ───────── */}
      <section aria-labelledby="news-h1" className="relative isolate overflow-hidden bg-royal-deep text-white">
        <div className="absolute inset-0 z-0 lg:left-[38%]">
          <Image src="/images/services/ppe-safety-supplies.webp" alt="" aria-hidden="true" fill priority sizes="(min-width: 1024px) 62vw, 100vw" className="object-cover" />
        </div>
        <div aria-hidden="true" className="absolute inset-0 z-[1] bg-royal-deep/80 lg:hidden" />
        <div aria-hidden="true" className="absolute inset-y-0 left-0 z-[1] hidden w-[57%] bg-royal-bright [clip-path:polygon(0_0,100%_0,80%_100%,0_100%)] lg:block" />
        <div aria-hidden="true" className="absolute inset-y-0 left-0 z-[2] hidden w-[56%] bg-gradient-to-r from-royal-deep via-royal-deep to-royal-dark [clip-path:polygon(0_0,100%_0,80%_100%,0_100%)] lg:block" />
        <div className="container relative z-[3] flex min-h-[440px] items-center py-16 lg:min-h-[480px]">
          <div className="max-w-xl">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-white/70">
              <ol className="flex items-center gap-2">
                <li>
                  <Link href="/" className="hover:text-white hover:underline">Home</Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-white">News</li>
              </ol>
            </nav>
            <h1 id="news-h1" className="font-heading text-[48px] font-bold leading-[1.02] sm:text-[64px]">
              News &amp;
              <span className="block text-royal-sky">Updates.</span>
            </h1>
            <p className="mt-5 text-lg text-white/85">Workplace safety tips, product guidance and updates from the Nevada Engineering team.</p>
            {featured ? (
              <Link href={`/news/${featured.slug}`} className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 font-heading font-semibold text-white shadow-[0_10px_24px_rgba(37,99,235,0.45)] hover:bg-accent-hover">
                Read the Latest <Icon name="arrowRight" size={18} />
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {/* ───────── FEATURE BAND ───────── */}
      <section aria-labelledby="topics-heading" className="border-b border-royal/10 bg-surface">
        <div className="container grid items-center gap-10 py-12 lg:grid-cols-[1fr_1.8fr]">
          <div>
            <p className="flex items-center gap-3 font-heading text-eyebrow font-semibold uppercase text-royal">
              Stay Informed <span aria-hidden="true" className="h-px w-16 bg-royal-bright" />
            </p>
            <h2 id="topics-heading" className="mt-2 font-display text-[30px] font-semibold text-royal-ink lg:text-[36px]">
              Tips. Guides. Updates.
            </h2>
          </div>
          <ul className="grid gap-8 sm:grid-cols-3 sm:divide-x sm:divide-royal/15">
            {topics.map((t) => (
              <li key={t.title} className="text-center sm:px-4">
                <Icon name={t.icon} size={32} className="mx-auto text-royal-bright" />
                <h3 className="mt-3 font-heading text-lg font-bold text-royal-ink">{t.title}</h3>
                <p className="mt-1 text-sm text-ink-muted">{t.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {news.length === 0 ? (
        <section className="bg-white py-16">
          <div className="container rounded-[24px] bg-surface p-10 text-center">
            <p className="font-heading text-h3 font-semibold text-royal-ink">Updates coming soon</p>
            <p className="mt-2 text-ink-muted">Check back for news, project updates and safety tips.</p>
          </div>
        </section>
      ) : (
        <>
          {/* ───────── FEATURED ARTICLE (split band) ───────── */}
          <section aria-labelledby="featured-heading" className="relative isolate overflow-hidden bg-royal-deep text-white">
            <div className="grid lg:grid-cols-[45%_55%]">
              <div className="relative min-h-[280px] lg:min-h-[420px] lg:[clip-path:polygon(0_0,100%_0,86%_100%,0_100%)]">
                <Image src={featured.image.src} alt={featured.image.alt} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
              </div>
              <div className="flex items-center px-4 py-14 sm:px-6 lg:py-16 lg:pl-12 lg:pr-[max(24px,calc((100vw-1200px)/2))]">
                <div>
                  <p className="flex items-center gap-3 font-heading text-eyebrow font-semibold uppercase text-royal-sky">
                    Featured Article <span aria-hidden="true" className="h-px w-16 bg-royal-sky/60" />
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-royal-sky">
                    <Icon name="shield" size={13} /> Workplace Safety
                  </span>
                  <h2 id="featured-heading" className="mt-4 font-display text-[30px] font-semibold leading-tight sm:text-[38px]">
                    {featured.title}
                  </h2>
                  {featured.date ? <time dateTime={featured.date} className="mt-2 block text-sm text-white/60">{formatDate(featured.date)}</time> : null}
                  <p className="mt-4 max-w-xl text-white/85">{featured.excerpt}</p>
                  <Link href={`/news/${featured.slug}`} className="mt-8 inline-flex h-12 items-center gap-2 rounded-full border-[1.5px] border-white/80 px-6 font-heading font-semibold text-white hover:bg-white hover:text-royal-deep">
                    Read Article <Icon name="arrowRight" size={18} />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* ───────── ARTICLE CARDS ───────── */}
          <section aria-labelledby="articles-heading" className="bg-white py-16 lg:py-20">
            <div className="container">
              <p className="flex items-center gap-3 font-heading text-eyebrow font-semibold uppercase text-royal">
                Latest Articles <span aria-hidden="true" className="h-px w-16 bg-royal-bright" />
              </p>
              <h2 id="articles-heading" className="mt-2 font-display text-[32px] font-semibold text-royal-ink sm:text-[40px]">
                More from Our Team
              </h2>
              <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {(rest.length ? [...rest, featured] : [featured]).map((post) => (
                  <li key={post.slug} className="flex">
                    <article className="group relative flex w-full flex-col overflow-hidden rounded-[22px] border border-royal/10 bg-white shadow-[0_12px_32px_rgba(10,31,107,0.10)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_rgba(10,31,107,0.18)]">
                      <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                        <Image src={post.image.src} alt={post.image.alt} fill sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-royal-deep/60 to-transparent" />
                        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-royal-bright px-3 py-1 text-xs font-semibold text-white">
                          <Icon name="shield" size={13} /> Workplace Safety
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        {post.date ? <time dateTime={post.date} className="text-sm text-ink-muted">{formatDate(post.date)}</time> : null}
                        <h3 className="font-heading text-[22px] font-bold leading-tight text-royal-ink group-hover:text-royal-bright">{post.title}</h3>
                        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink-muted">{post.excerpt}</p>
                        <span className="mt-5 inline-flex items-center gap-2 border-t border-royal/10 pt-4 font-heading font-semibold text-royal-bright">
                          Read Article <Icon name="arrowRight" size={16} className="transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                      <Link href={`/news/${post.slug}`} aria-label={`Read: ${post.title}`} className="absolute inset-0 z-[1] rounded-[22px]" />
                    </article>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}

      {/* ───────── RESOURCES (split band) ───────── */}
      <section aria-labelledby="resources-heading" className="relative isolate overflow-hidden bg-royal-deep text-white">
        <div className="grid lg:grid-cols-[42%_58%]">
          <div className="relative min-h-[260px] lg:min-h-[360px] lg:[clip-path:polygon(0_0,100%_0,86%_100%,0_100%)]">
            <Image src="/images/products/construction-materials.webp" alt="Site engineer and supervisor in hard hats and hi-vis vests reviewing plans beside safety boots" fill sizes="(min-width: 1024px) 42vw, 100vw" className="object-cover" />
          </div>
          <div className="grid items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_auto] lg:pl-12 lg:pr-[max(24px,calc((100vw-1200px)/2))]">
            <div>
              <p className="font-heading text-eyebrow font-semibold uppercase text-royal-sky">Safety Resources</p>
              <h2 id="resources-heading" className="mt-2 font-display text-[30px] font-semibold leading-tight sm:text-[36px]">
                Stay Safe.
                <br />
                Stay Productive.
              </h2>
              <p className="mt-3 max-w-md text-white/80">Everything you need to equip your team with reliable protective equipment.</p>
            </div>
            <ul className="space-y-3 lg:border-l lg:border-white/20 lg:pl-8">
              {resources.map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="group inline-flex items-center gap-3 text-white/90 hover:text-white">
                    <Icon name={r.icon} size={20} className="text-royal-sky" />
                    <span className="group-hover:underline">{r.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───────── CTA BANNER ───────── */}
      <section aria-labelledby="news-cta" className="relative isolate overflow-hidden bg-royal-deep text-white">
        <Image src="/images/products/bearings-and-spares.webp" alt="" aria-hidden="true" fill sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-royal-deep via-royal-deep/90 to-royal-dark/50" />
        <div className="container flex flex-col items-start justify-between gap-8 py-14 lg:flex-row lg:items-center">
          <div>
            <h2 id="news-cta" className="font-display text-[30px] font-semibold sm:text-[36px]">Equip Your Team With Reliable Safety Products</h2>
            <p className="mt-2 text-white/85">Individual and bulk orders — contact us today for a quotation.</p>
          </div>
          <Link href="/quote" className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-accent px-7 font-heading font-semibold text-white shadow-[0_10px_24px_rgba(37,99,235,0.45)] hover:bg-accent-hover">
            Request a Quote <Icon name="arrowRight" size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
