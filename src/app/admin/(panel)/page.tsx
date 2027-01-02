import Link from "next/link";
import { Suspense } from "react";
import { ConnectionsPanel, ConnectionsPanelLoading } from "@/components/admin/ConnectionsPanel";
import { Icon } from "@/components/shared/Icon";
import { listMedia } from "@/server/media/library";
import { readContent } from "@/server/content/store";
import { can } from "@/server/auth/people";

const n = (v: unknown): number => (Array.isArray(v) ? v.length : 0);

/** Count values on a content object (data is JSON parsed from src/content/data/*.json). */
async function count(name: string, key: string): Promise<number> {
  const d = (await readContent(name).catch(() => ({}))) as Record<string, unknown>;
  return n(d[key]);
}

export default async function AdminHome({ searchParams }: { searchParams?: { noaccess?: string } }) {
  const [services, categories, products, projects, news, team, testimonials, nav] = await Promise.all([
    count("services", "services"),
    count("products", "productCategories"),
    count("products", "products"),
    count("projects", "projects"),
    count("news", "news"),
    count("team", "team"),
    count("testimonials", "testimonials"),
    readContent("navigation").catch(() => ({ mainNav: [], footerCompanyLinks: [] })),
  ]);
  const images = await listMedia()
    .then((m) => m.length)
    .catch(() => null);
  const showConnections = await can("settings.view");
  const menuLinks = n((nav as { mainNav?: unknown[] }).mainNav) + n((nav as { footerCompanyLinks?: unknown[] }).footerCompanyLinks);

  const stats = [
    { label: "Services", value: services, sub: "on the website", icon: "gear", grad: "from-[#1D4ED8] to-[#0A1F6B]", href: "/admin/services" },
    { label: "Products", value: products, sub: `${categories} categories`, icon: "box", grad: "from-[#0E7490] to-[#0A1F6B]", href: "/admin/products" },
    { label: "Projects", value: projects, sub: "in the portfolio", icon: "layers", grad: "from-[#4338CA] to-[#1E1B4B]", href: "/admin/projects" },
    { label: "News posts", value: news, sub: "published", icon: "quote", grad: "from-[#2563EB] to-[#1E3A8A]", href: "/admin/news" },
    { label: "Images", value: images ?? "—", sub: "in the library", icon: "upload", grad: "from-[#0891B2] to-[#155E75]", href: "/admin/media" },
  ];

  const breakdown = [
    { label: "Services", value: services, href: "/admin/services" },
    { label: "Product categories", value: categories, href: "/admin/products" },
    { label: "Products", value: products, href: "/admin/products" },
    { label: "Projects", value: projects, href: "/admin/projects" },
    { label: "News posts", value: news, href: "/admin/news" },
    { label: "Team (directors)", value: team, href: "/admin/team" },
    { label: "Testimonials", value: testimonials, href: "/admin/testimonials" },
    { label: "Menu links", value: menuLinks, href: "/admin/menus" },
  ];
  const max = Math.max(1, ...breakdown.map((b) => b.value));

  const quick = [
    { label: "New service", href: "/admin/services?new=1", icon: "gear" },
    { label: "New product", href: "/admin/products?new=1", icon: "box" },
    { label: "New project", href: "/admin/projects?new=1", icon: "layers" },
    { label: "New news post", href: "/admin/news?new=1", icon: "quote" },
    { label: "Upload images", href: "/admin/media", icon: "upload" },
    { label: "Edit menus", href: "/admin/menus", icon: "menu" },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      {searchParams?.noaccess ? (
        <p role="alert" className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
          Your role doesn&apos;t include that section ({searchParams.noaccess.replace(/[^a-zA-Z]/g, "")}). Ask an administrator if you need access.
        </p>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Overview</h1>
          <p className="mt-1 text-ad-muted">Your website content at a glance.</p>
        </div>
        <Link href="/" target="_blank" className="rounded-lg border border-ad-border bg-ad-panel px-4 py-2 text-sm font-semibold text-ad-text hover:bg-ad-panel2">
          View website ↗
        </Link>
      </div>

      {/* Stat cards */}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className={`group flex h-full flex-col rounded-2xl bg-gradient-to-br ${s.grad} p-5 text-white shadow-lg ring-1 ring-white/10 transition-transform hover:-translate-y-0.5`}>
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
                <Icon name={s.icon} size={22} />
              </span>
              <span className="mt-4 font-heading text-4xl font-bold leading-none">{s.value}</span>
              <span className="mt-2 text-sm font-semibold">{s.label}</span>
              <span className="text-xs text-white/70">{s.sub}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Content breakdown */}
        <section className="rounded-2xl border border-ad-border bg-ad-panel p-6">
          <h2 className="font-heading text-lg font-bold text-white">Content breakdown</h2>
          <p className="mt-1 text-sm text-ad-muted">How much of each thing is on the site. Click a row to edit it.</p>
          <ul className="mt-5 space-y-3">
            {breakdown.map((b) => (
              <li key={b.label}>
                <Link href={b.href} className="group block">
                  <span className="flex items-center justify-between text-sm">
                    <span className="text-ad-text group-hover:text-ad-accent">{b.label}</span>
                    <span className="font-semibold text-ad-muted">{b.value}</span>
                  </span>
                  <span className="mt-1 block h-2 overflow-hidden rounded-full bg-ad-panel2">
                    <span className="block h-full rounded-full bg-gradient-to-r from-ad-accent to-ad-bright" style={{ width: `${(b.value / max) * 100}%` }} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Quick actions */}
        <section className="rounded-2xl border border-ad-border bg-ad-panel p-6">
          <h2 className="font-heading text-lg font-bold text-white">Quick actions</h2>
          <p className="mt-1 text-sm text-ad-muted">Jump straight in.</p>
          <ul className="mt-5 grid grid-cols-2 gap-3">
            {quick.map((q) => (
              <li key={q.href}>
                <Link href={q.href} className="flex items-center gap-2 rounded-xl border border-ad-border bg-ad-panel2 px-3 py-3 text-sm font-medium text-ad-text hover:border-ad-accent/40 hover:text-ad-accent">
                  <Icon name={q.icon} size={16} className="text-ad-accent" /> {q.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/admin/settings" className="mt-5 flex items-center justify-between rounded-xl border border-ad-border bg-ad-panel2 px-4 py-3 text-sm font-semibold text-ad-text hover:text-ad-accent">
            Settings <Icon name="arrowRight" size={16} />
          </Link>
        </section>
      </div>

      {showConnections ? (
        <Suspense fallback={<ConnectionsPanelLoading />}>
          <ConnectionsPanel />
        </Suspense>
      ) : null}
    </div>
  );
}
