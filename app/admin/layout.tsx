import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Admin | Nevada Engineering",
  description: "Website content dashboard for Nevada Engineering Services and Supplies Ltd. Authorised staff only — log in to edit services, products, projects and news.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminRoot({ children }: { children: ReactNode }) {
  return <div className="admin-root min-h-screen bg-ad-bg text-ad-text [color-scheme:dark]">{children}</div>;
}
