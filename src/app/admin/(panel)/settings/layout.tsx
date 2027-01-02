import type { ReactNode } from "react";
import { SettingsNav } from "@/components/admin/SettingsNav";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="font-heading text-3xl font-bold text-white">Settings</h1>
      <p className="mt-2 text-ad-muted">Everything here is stored in your content, so nothing about the site is hard-coded.</p>
      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
        <div className="min-w-0 lg:sticky lg:top-6">
          <SettingsNav />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
