import Link from "next/link";
import { Icon } from "@/components/Icon";
import { readContent } from "@/lib/admin/store";

type Nav = { mainNav: unknown[]; footerCompanyLinks: unknown[] };

export default async function MenusPage() {
  const data = (await readContent("navigation").catch(() => ({ mainNav: [], footerCompanyLinks: [] }))) as Nav;
  const menus = [
    { slug: "header", title: "Main menu", description: "Main menu (top of every page)", count: data.mainNav?.length ?? 0 },
    { slug: "footer", title: "Footer: Company", description: "Footer — Company links column", count: data.footerCompanyLinks?.length ?? 0 },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Menus</h1>
          <p className="mt-2 max-w-xl text-ad-muted">The links in the site&apos;s header and footer. Open a menu to rename, reorder, add or remove links.</p>
        </div>
        <button
          type="button"
          disabled
          title="This site uses one fixed header menu and one footer menu — both are built in."
          className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-ad-border bg-ad-panel px-4 py-2 text-sm font-semibold text-ad-muted"
        >
          <Icon name="plus" size={16} /> New menu
        </button>
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {menus.map((m) => (
          <li key={m.slug}>
            <Link
              href={`/admin/menus/${m.slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-ad-border bg-ad-panel p-5 transition-colors hover:border-ad-accent/40 hover:bg-ad-panel2"
            >
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-ad-panel2 text-ad-accent ring-1 ring-ad-border group-hover:bg-ad-bright group-hover:text-white">
                <Icon name="menu" size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-heading text-lg font-bold text-white group-hover:text-ad-accent">{m.title}</span>
                <span className="block truncate text-sm text-ad-muted">{m.description}</span>
              </span>
              <span className="shrink-0 rounded-full bg-ad-panel2 px-3 py-1 text-xs font-semibold text-ad-muted ring-1 ring-ad-border">
                {m.count} {m.count === 1 ? "link" : "links"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
