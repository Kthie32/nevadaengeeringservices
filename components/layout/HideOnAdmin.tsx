"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Renders the public site's chrome (top bar, header, footer, floating buttons) everywhere except /admin. */
export function HideOnAdmin({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname?.startsWith("/admin/")) return null;
  return <>{children}</>;
}
