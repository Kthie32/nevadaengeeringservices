import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { Placeholder } from "@/components/Placeholder";
import { CatalogView, ProductsCatalog } from "@/components/products/ProductsCatalog";
import { productCategories, products } from "@/content/products";
import { site } from "@/content/site";
import { isPlaceholder, whatsappLink } from "@/lib/config";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { ensureContent } from "@/lib/liveContent";
import { SystemPage } from "@/components/cms/SystemPage";

/**
 * PRODUCTS — layout inspired by the "Axis Works / Precision Manufacturing" template
 * (big statement hero with stat row, "One factory. Complete control." capability section with
 * numbered cards, bold full-width CTA band) — recoloured in the site-wide royal-blue palette.
 */

export const metadata = pageMetadata({
  title: "PPE, Industrial Spares & Solar Supplies Uganda | Nevada",
  description:
    "PPE suppliers and industrial spares in Uganda: bearings, belts, filters, lubricants, electrical parts, solar equipment, welding and construction materials.",
  path: "/products",
  image: "/images/products/bearings-and-spares.webp",
});

export default async function ProductsPage() {
  await ensureContent();
  return <SystemPage pageKey="products" blocks={{ body: <Body /> }} />;
}

/** The built-in page content (one block in the admin page layout). */
function Body() {
  const stats = [
    { value: String(productCategories.length), label: "Product categories" },
    { value: String(products.length), label: "Product lines listed" },
    { value: "Bulk", label: "& individual orders" },
  ];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Products", path: "/products" }])} />

      {/* ───────── HERO (Axis: "Precision built for what comes next.") ───────── */}
      <section aria-labelledby="products-h1" className="relative isolate overflow-hidden bg-gradient-to-br from-surface via-white to-mist">
        <div aria-hidden="true" className="absolute bottom-0 left-0 -z-10 hidden h-9 w-[14%] bg-royal-deep lg:block" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.55) 2.2px, transparent 2.4px)", backgroundSize: "18px 18px" }} />
        <div className="container grid items-center gap-8 py-10 lg:grid-cols-[1.05fr_1fr] lg:py-12">
          <div>
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink-muted">
              <ol className="flex items-center gap-2">
                <li>
                  <Link href="/" className="hover:text-royal-bright hover:underline">Home</Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="font-semibold text-royal">Products</li>
              </ol>
            </nav>
            <p className="flex items-center gap-4 font-mono text-xs uppercase tracking-[0.25em] text-royal-ink/70">
              Products &amp; Industrial Supplies <span aria-hidden="true" className="h-px w-16 bg-royal-bright/50" />
            </p>
            <h1 id="products-h1" className="mt-5 font-body text-[2.6rem] md:text-6xl xl:text-7xl font-bold leading-[1.05] tracking-tight text-royal-ink">
              Quality supplies <span className="text-royal-bright">for every job.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-muted">{site.productsIntro}</p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link href="/quote" className="inline-flex h-12 items-center gap-2 rounded-full bg-royal-bright px-7 font-heading font-semibold text-white shadow-[0_10px_24px_rgba(37,99,235,0.4)] hover:bg-royal">
                Request a Quote <Icon name="arrowRight" size={18} />
              </Link>
              {isPlaceholder(site.catalogueUrl) ? (
                <Placeholder inline label="CATALOGUE_URL — Download Catalogue (PDF)" className="h-12" />
              ) : (
                <a href={site.catalogueUrl} download className="inline-flex items-center gap-2 border-b border-royal-ink/40 pb-1 font-heading font-semibold text-royal-ink hover:border-royal-bright hover:text-royal-bright">
                  <Icon name="download" size={18} /> Download Catalogue
                </a>
              )}
            </div>
            {/* stat row with dividers */}
            <dl className="mt-7 grid max-w-xl grid-cols-3 divide-x divide-royal/15 border-t border-royal/15 pt-6">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse px-4 first:pl-0">
                  <dt className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">{s.label}</dt>
                  <dd className="font-body text-[28px] font-semibold text-royal-ink sm:text-[34px]">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Visual: dramatic product image with glow + floating PPE chips */}
          <div className="relative mx-auto w-full max-w-[560px]">
            <div aria-hidden="true" className="absolute inset-6 -z-10 rounded-full bg-royal-bright/25 blur-3xl" />
            <div className="relative aspect-[5/4] overflow-hidden rounded-[28px] shadow-[0_30px_60px_rgba(10,31,107,0.3)] ring-1 ring-white">
              <Image src="/images/products/bearings-and-spares.webp" alt="Assorted bearings, oil seals, couplings, gears, belts and gear motors" fill priority sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-tr from-royal-deep/70 via-royal-deep/10 to-transparent" />
              <p className="absolute bottom-5 left-5 font-mono text-xs uppercase tracking-[0.25em] text-white/90">Sourced · Quoted · Delivered</p>
            </div>
            {[
              { src: "/images/products/ppe/safety-helmet-cutout.png", alt: "Yellow safety helmet", cls: "-left-6 top-8 h-24 w-24 animate-float" },
              { src: "/images/products/ppe/safety-gloves.webp", alt: "Coated safety gloves", cls: "-right-4 top-1/3 h-20 w-20 animate-bob" },
              { src: "/images/products/ppe/safety-boots.webp", alt: "Leather safety boot", cls: "-bottom-6 left-1/4 h-20 w-20 animate-bob [animation-delay:1.2s]" },
            ].map((chip) => (
              <span key={chip.src} className={`motion-safe-loop absolute hidden items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-[0_16px_32px_rgba(10,31,107,0.22)] ring-1 ring-royal/10 sm:flex ${chip.cls}`}>
                <Image src={chip.src} alt={chip.alt} width={96} height={96} className="h-full w-full object-contain" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── CATALOGUE (Axis: "One factory. Complete control.") ───────── */}
      <section aria-labelledby="catalogue-heading" className="relative bg-white py-10 lg:py-12">
        <div className="container">
          <div className="mb-7 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="flex items-center gap-4 font-mono text-xs uppercase tracking-[0.25em] text-royal-ink/70">
                Our Catalogue <span aria-hidden="true" className="h-px w-16 bg-royal-bright/50" />
              </p>
              <h2 id="catalogue-heading" className="mt-4 font-body text-4xl md:text-5xl xl:text-6xl font-bold leading-tight tracking-tight text-royal-ink">
                One supplier. <span className="text-royal-bright">Every part you need.</span>
              </h2>
              <p className="mt-3 max-w-2xl text-ink-muted">Choose a category or browse everything. Every item can be quoted in single or bulk quantities.</p>
            </div>
            <p className="font-mono text-xs uppercase leading-relaxed tracking-[0.25em] text-royal-ink/60 lg:text-right">
              Spares · Electrical
              <br />
              Solar · Safety
              <br />
              Construction
            </p>
          </div>

          <Suspense fallback={<CatalogView categories={productCategories} products={products} initial="all" />}>
            <ProductsCatalog categories={productCategories} products={products} />
          </Suspense>
        </div>
      </section>

      {/* ───────── CTA BAND (Axis: "Build the part others cannot.") ───────── */}
      <section aria-labelledby="products-cta" className="relative isolate overflow-hidden bg-gradient-to-r from-royal-deep via-royal to-royal-bright text-white">
        <Icon name="gear" size={420} aria-hidden="true" className="motion-safe-loop absolute -right-16 top-1/2 -z-10 hidden -translate-y-1/2 animate-spin-slow text-white/10 md:block" />
        <div className="container py-10 lg:py-12">
          <p className="flex items-center gap-4 font-mono text-xs uppercase tracking-[0.25em] text-white/80">
            Can&apos;t find it? <span aria-hidden="true" className="h-px w-16 bg-white/50" />
          </p>
          <h2 id="products-cta" className="mt-4 max-w-2xl font-body text-4xl md:text-5xl xl:text-6xl font-bold leading-[1.1] tracking-tight">
            We&apos;ll source the part you need.
          </h2>
          <p className="mt-4 max-w-xl text-lg text-white/85">Send us the part number, a photo or a drawing and we&apos;ll come back with a quotation.</p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link href="/quote" className="inline-flex h-12 items-center gap-2 rounded-full bg-royal-deep px-7 font-heading font-semibold text-white shadow-[0_10px_24px_rgba(10,31,107,0.45)] hover:bg-royal-ink">
              Request a Quote <Icon name="arrowRight" size={18} />
            </Link>
            <a
              href={whatsappLink("Hello Nevada Engineering, I'm looking for a part. Can you help me source it?")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center gap-2 rounded-full border-[1.5px] border-white/80 px-6 font-heading font-semibold text-white hover:bg-white hover:text-royal-deep"
            >
              <Icon name="whatsapp" size={20} /> Ask on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <span className="text-sm text-white/75">Response during working hours</span>
          </div>
        </div>
      </section>
    </>
  );
}
