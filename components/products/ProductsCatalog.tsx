"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import type { Product, ProductCategory } from "@/content/products";
import { whatsappLink } from "@/lib/config";

/**
 * Products catalogue — Axis-Works-style numbered cards in the royal palette.
 * Tabs: "All" (products grouped under numbered category headers) or one category.
 * The selection is mirrored in ?category=… so tabs are shareable and the home page can deep-link.
 */

const pad = (n: number) => String(n).padStart(2, "0");
const isPhoto = (p: Product) => !p.image.src.includes("/ppe/"); // PPE shots are cut-outs on white → contain

function ProductCard({ product, index, category }: { product: Product; index: number; category: ProductCategory }) {
  return (
    <article className="group relative flex h-full flex-col rounded-[20px] border border-royal/10 bg-white p-5 shadow-[0_10px_30px_rgba(10,31,107,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-royal-bright/40 hover:shadow-[0_22px_44px_rgba(10,31,107,0.16)]">
      {/* Axis-style index row: number · dot · rule */}
      <div className="mb-4 flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-royal-ink/60" aria-hidden="true">
        <span>{pad(index)}</span>
        <span className="h-2 w-2 rounded-full bg-royal-bright transition-transform group-hover:scale-150" />
        <span className="h-px flex-1 bg-gradient-to-r from-royal/30 to-transparent" />
      </div>

      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-[#F4F7FE] to-[#E6EEFC]">
        <Image
          src={product.image.src}
          alt={product.image.alt}
          fill
          sizes="(min-width: 1280px) 280px, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          className={`transition-transform duration-500 group-hover:scale-[1.06] ${isPhoto(product) ? "object-cover" : "object-contain p-6 mix-blend-multiply"}`}
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-royal shadow-sm backdrop-blur">
          <Icon name={category.icon} size={13} /> {category.name.split(" ")[0] === "Personal" ? "PPE" : category.name.split(" & ")[0].split(",")[0]}
        </span>
      </div>

      <h3 className="mt-5 font-heading text-2xl font-bold leading-tight text-royal-ink">{product.name}</h3>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-ink-muted">{product.description}</p>

      <div className="mt-5 flex items-center gap-2">
        <Link
          href={`/quote?product=${product.slug}`}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-royal-bright px-4 font-heading text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(37,99,235,0.35)] transition-colors hover:bg-royal"
        >
          Request Quote <Icon name="arrowRight" size={16} />
          <span className="sr-only"> for {product.name}</span>
        </Link>
        <a
          href={whatsappLink(`Hello Nevada Engineering, I would like to ask about: ${product.name}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-royal/15 text-[#128C4B] transition-colors hover:border-whatsapp hover:bg-whatsapp hover:text-white"
          aria-label={`Ask about ${product.name} on WhatsApp (opens in a new tab)`}
        >
          <Icon name="whatsapp" size={20} />
        </a>
      </div>
    </article>
  );
}

function Group({ category, number, items }: { category: ProductCategory; number: number; items: Product[] }) {
  return (
    <section aria-labelledby={`cat-${category.slug}`} className="scroll-mt-32">
      <div className="mb-6 flex flex-col gap-3 border-b border-royal/15 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="font-heading text-[44px] font-bold leading-none text-royal/15" aria-hidden="true">
            {pad(number)}
          </span>
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-royal-light via-royal to-royal-deep text-white shadow-[0_8px_18px_rgba(31,69,196,0.35)]">
            <Icon name={category.icon} size={22} />
          </span>
          <div>
            <h2 id={`cat-${category.slug}`} className="font-heading text-3xl md:text-4xl font-bold leading-tight text-royal-ink">
              {category.name}
            </h2>
            <p className="text-sm text-ink-muted">{category.tagline}</p>
          </div>
        </div>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-royal-ink/60">
          {items.length} {items.length === 1 ? "product" : "products"}
        </p>
      </div>
      <ul className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${items.length >= 4 ? "xl:grid-cols-4" : ""}`}>
        {items.map((p, i) => (
          <li key={p.slug}>
            <ProductCard product={p} index={i + 1} category={category} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CatalogView({ categories, products, initial }: { categories: ProductCategory[]; products: Product[]; initial: string }) {
  const valid = (s: string) => s === "all" || categories.some((c) => c.slug === s);
  const [active, setActive] = useState(valid(initial) ? initial : "all");

  useEffect(() => {
    const url = new URL(window.location.href);
    if (active === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", active);
    window.history.replaceState(null, "", url.toString());
  }, [active]);

  const groups = useMemo(
    () =>
      categories
        .map((c, i) => ({ category: c, number: i + 1, items: products.filter((p) => p.category === c.slug) }))
        .filter((g) => g.items.length > 0 && (active === "all" || g.category.slug === active)),
    [categories, products, active],
  );
  const shown = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div>
      {/* Category tabs */}
      <div role="group" aria-label="Filter products by category" className="sticky top-[72px] z-20 -mx-4 mb-7 border-y border-royal/10 bg-white/85 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:px-3">
        <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
          {[{ slug: "all", name: "All", icon: "layers" }, ...categories].map((c) => {
            const selected = c.slug === active;
            const count = c.slug === "all" ? products.length : products.filter((p) => p.category === c.slug).length;
            return (
              <button
                key={c.slug}
                type="button"
                aria-pressed={selected}
                onClick={() => setActive(c.slug)}
                className={`inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-all ${
                  selected
                    ? "border-royal-bright bg-royal-bright text-white shadow-[0_8px_18px_rgba(37,99,235,0.35)]"
                    : "border-royal/15 bg-white text-royal-ink hover:border-royal-bright hover:text-royal-bright"
                }`}
              >
                <Icon name={c.icon} size={16} />
                {c.name}
                <span className={`rounded-full px-2 text-xs ${selected ? "bg-white/20" : "bg-royal-tint text-royal"}`}>{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Showing {shown} products{active === "all" ? " in all categories" : ` in ${groups[0]?.category.name ?? ""}`}.
      </p>

      <div className="space-y-10">
        {groups.map((g) => (
          <Group key={g.category.slug} {...g} />
        ))}
      </div>
    </div>
  );
}

/** Reads ?category= and renders the catalogue. Wrap in <Suspense> with a CatalogView fallback. */
export function ProductsCatalog({ categories, products }: { categories: ProductCategory[]; products: Product[] }) {
  const params = useSearchParams();
  return <CatalogView categories={categories} products={products} initial={params.get("category") ?? "all"} />;
}
