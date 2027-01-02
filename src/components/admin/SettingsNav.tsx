"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { settingsSections } from "@/lib/admin/settingsSections";

export function SettingsNav() {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label="Settings sections" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
      {settingsSections.map((s) => {
        const href = `/admin/settings/${s.slug}`;
        const active = pathname === href;
        return (
          <Link
            key={s.slug}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`block shrink-0 rounded-xl border px-4 py-3 transition-colors ${
              active ? "border-ad-accent/40 bg-ad-panel2" : "border-transparent hover:bg-white/5"
            }`}
          >
            <span className={`block text-sm font-semibold ${active ? "text-white" : "text-ad-text"}`}>{s.label}</span>
            <span className="mt-0.5 hidden text-xs text-ad-muted lg:block">{s.desc}</span>
          </Link>
        );
      })}
    </nav>
  );
}
