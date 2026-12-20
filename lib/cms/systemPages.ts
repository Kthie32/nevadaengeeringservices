/**
 * BUILT-IN ("system") PAGES — Home, About, Services… keep their hand-crafted design, but their
 * layout is now a list of sections an admin can reorder, hide, add to and restyle. The hand-built
 * parts are `system:<block>` sections; their TEXT is edited in the matching content screen.
 * Shared by server and client (no server-only imports).
 */
import type { Page, Section } from "@/lib/admin/pageSections";

export type SystemBlock = { key: string; label: string; editHref?: string; editLabel?: string };
export type SystemPageDef = { key: string; title: string; path: string; blocks: SystemBlock[] };

const site = (label: string) => ({ editHref: "/admin/settings/general", editLabel: `Edit text in Settings → General (${label})` });

export const SYSTEM_PAGES: SystemPageDef[] = [
  {
    key: "home",
    title: "Home",
    path: "/",
    blocks: [
      { key: "hero", label: "Hero (photo stage)", ...site("hero") },
      { key: "features", label: "Practical. Reliable. Safe.", ...site("features") },
      { key: "about", label: "About + Tailored Solutions", ...site("about") },
      { key: "process", label: "How it works + Recent projects", ...site("process") },
      { key: "excellence", label: "Engineering excellence (3 cards)", ...site("excellence") },
      { key: "products", label: "Quality supplies (category orbit)", editHref: "/admin/products", editLabel: "Edit products" },
      { key: "team", label: "Team", editHref: "/admin/team", editLabel: "Edit team" },
      { key: "testimonials", label: "Testimonials & trust", editHref: "/admin/testimonials", editLabel: "Edit testimonials" },
      { key: "cta", label: "Photo call-to-action", ...site("ctaBand") },
    ],
  },
  { key: "about", title: "About", path: "/about", blocks: [{ key: "body", label: "About page content", ...site("about") }] },
  { key: "services", title: "Services", path: "/services", blocks: [{ key: "body", label: "Services page content", editHref: "/admin/services", editLabel: "Edit services" }] },
  { key: "products", title: "Products", path: "/products", blocks: [{ key: "body", label: "Products catalogue", editHref: "/admin/products", editLabel: "Edit products" }] },
  { key: "projects", title: "Projects", path: "/projects", blocks: [{ key: "body", label: "Projects portfolio", editHref: "/admin/projects", editLabel: "Edit projects" }] },
  { key: "team", title: "Team", path: "/team", blocks: [{ key: "body", label: "Team page content", editHref: "/admin/team", editLabel: "Edit team" }] },
  { key: "news", title: "News", path: "/news", blocks: [{ key: "body", label: "News listing", editHref: "/admin/news", editLabel: "Edit news" }] },
  { key: "contact", title: "Contact", path: "/contact", blocks: [{ key: "body", label: "Contact card, form and map", editHref: "/admin/settings/business", editLabel: "Edit contact details" }] },
  { key: "quote", title: "Request a Quote", path: "/quote", blocks: [{ key: "body", label: "Quote request form", editHref: "/admin/forms", editLabel: "Edit forms" }] },
  { key: "faq", title: "FAQs", path: "/faq", blocks: [{ key: "body", label: "FAQ list", editHref: "/admin/faq", editLabel: "Edit FAQs" }] },
  { key: "gallery", title: "Gallery", path: "/gallery", blocks: [{ key: "body", label: "Gallery albums", editHref: "/admin/gallery", editLabel: "Edit gallery" }] },
];

export const getSystemPage = (key: string) => SYSTEM_PAGES.find((p) => p.key === key);
export const systemBlockType = (key: string) => `system:${key}`;
export const systemBlockKey = (type: string) => type.replace(/^system:/, "");

/** A fresh system page record with its default layout (= the original design). */
export function defaultSystemPage(key: string): Page {
  const def = getSystemPage(key)!;
  const sections: Section[] = def.blocks.map((b) => ({ id: `sys-${b.key}`, type: systemBlockType(b.key), data: {} }));
  const now = new Date(0).toISOString();
  return {
    id: `sys-${key}`,
    kind: "system",
    systemKey: key,
    slug: def.path === "/" ? "" : def.path.slice(1),
    title: def.title,
    status: "published",
    updatedAt: now,
    seo: { title: "", description: "" },
    sections,
    live: { title: def.title, seo: { title: "", description: "" }, sections, publishedAt: now },
  };
}

/** All system pages: stored records where they exist, defaults otherwise (in SYSTEM_PAGES order). */
export function withSystemPages(pages: Page[]): Page[] {
  const sys = SYSTEM_PAGES.map((d) => {
    const stored = pages.find((p) => p.kind === "system" && p.systemKey === d.key);
    if (!stored) return defaultSystemPage(d.key);
    // Keep only built-in blocks that exist in the code, and add any that are missing.
    const known = new Set(d.blocks.map((b) => systemBlockType(b.key)));
    const fix = (list: Section[]) => {
      const kept = list.filter((s) => !s.type.startsWith("system:") || known.has(s.type));
      const have = new Set(kept.map((s) => s.type));
      return [...kept, ...d.blocks.filter((b) => !have.has(systemBlockType(b.key))).map((b) => ({ id: `sys-${b.key}`, type: systemBlockType(b.key), data: {} }))];
    };
    return { ...stored, sections: fix(stored.sections), ...(stored.live ? { live: { ...stored.live, sections: fix(stored.live.sections) } } : {}) };
  });
  return [...sys, ...pages.filter((p) => p.kind !== "system")];
}

/* ── Paths & hierarchy ─────────────────────────────────────────────────────────────────────── */

/** Public URL of a page: built-in path, or parent path + slug (e.g. /about/our-history). */
export function pagePath(page: Page, pages: Page[], seen = new Set<string>()): string {
  if (page.kind === "system") return getSystemPage(page.systemKey ?? "")?.path ?? "/";
  const parentId = page.parentId ?? null;
  if (!parentId || seen.has(page.id)) return `/${page.slug}`;
  seen.add(page.id);
  if (parentId.startsWith("sys:")) {
    const sp = getSystemPage(parentId.slice(4));
    return sp ? `${sp.path === "/" ? "" : sp.path}/${page.slug}` : `/${page.slug}`;
  }
  const parent = pages.find((p) => p.id === parentId);
  return parent ? `${pagePath(parent, pages, seen).replace(/\/$/, "")}/${page.slug}` : `/${page.slug}`;
}

/** Parent options for a page: built-in pages + custom pages that are not this page or its descendants. */
export function parentOptions(page: Page | null, pages: Page[]): { id: string; label: string; path: string }[] {
  const descendants = new Set<string>();
  if (page) {
    const walk = (id: string) => pages.filter((p) => p.parentId === id).forEach((c) => (descendants.add(c.id), walk(c.id)));
    walk(page.id);
  }
  const sys = SYSTEM_PAGES.filter((s) => s.key !== "home").map((s) => ({ id: `sys:${s.key}`, label: `${s.title} (built-in)`, path: s.path }));
  const custom = pages
    .filter((p) => p.kind !== "system" && p.id !== page?.id && !descendants.has(p.id) && p.status !== "archived")
    .map((p) => ({ id: p.id, label: p.title, path: pagePath(p, pages) }));
  return [...sys, ...custom];
}

/** Children of a page (custom pages whose parent is this page). */
export function childPages(parentId: string, pages: Page[]): Page[] {
  return pages.filter((p) => p.kind !== "system" && p.parentId === parentId);
}

/** Breadcrumb trail from the top to this page. */
export function breadcrumbs(page: Page, pages: Page[]): { name: string; path: string }[] {
  const trail: { name: string; path: string }[] = [];
  let cur: Page | undefined = page;
  const seen = new Set<string>();
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    trail.unshift({ name: cur.live?.title ?? cur.title, path: pagePath(cur, pages) });
    const pid: string | null | undefined = cur.parentId;
    if (!pid) break;
    if (pid.startsWith("sys:")) {
      const sp = getSystemPage(pid.slice(4));
      if (sp) trail.unshift({ name: sp.title, path: sp.path });
      break;
    }
    cur = pages.find((p) => p.id === pid);
  }
  return [{ name: "Home", path: "/" }, ...trail.filter((t) => t.path !== "/")];
}

