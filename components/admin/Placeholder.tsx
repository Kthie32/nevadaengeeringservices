import Link from "next/link";
import { Icon } from "@/components/Icon";

/**
 * A clean "not built yet" page for admin sections that need infrastructure we haven't added
 * (a database for submissions/accounts, etc.). Honest about what it will do and what it needs.
 */
export function Placeholder({
  title,
  icon,
  intro,
  willDo,
  needs,
}: {
  title: string;
  icon: string;
  intro: string;
  willDo: string[];
  needs?: string;
}) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-ad-panel2 text-ad-accent ring-1 ring-ad-border">
          <Icon name={icon} size={22} />
        </span>
        <h1 className="font-heading text-3xl font-bold text-white">{title}</h1>
        <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-500/30">Not built yet</span>
      </div>
      <p className="mt-4 text-ad-muted">{intro}</p>

      <div className="mt-6 rounded-2xl border border-ad-border bg-ad-panel p-6">
        <p className="text-sm font-semibold text-white">What this section will do</p>
        <ul className="mt-3 space-y-2">
          {willDo.map((w) => (
            <li key={w} className="flex items-start gap-2 text-sm text-ad-muted">
              <Icon name="check" size={16} className="mt-0.5 shrink-0 text-ad-accent" /> {w}
            </li>
          ))}
        </ul>
      </div>

      {needs ? (
        <div className="mt-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5">
          <p className="text-sm font-semibold text-amber-200">Needs a database</p>
          <p className="mt-1 text-sm text-amber-100/80">{needs}</p>
        </div>
      ) : null}

      <Link href="/admin" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-ad-accent hover:underline">
        <Icon name="chevronDown" size={16} className="rotate-90" /> Back to dashboard
      </Link>
    </div>
  );
}
