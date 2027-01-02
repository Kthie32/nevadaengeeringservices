"use client";

import { usePathname } from "next/navigation";

/** Shown on every page while an admin is previewing drafts. */
export function PreviewBar() {
  const path = usePathname() ?? "/";
  if (path.startsWith("/admin")) return null;
  return (
    <div role="status" className="sticky top-0 z-[60] flex flex-wrap items-center justify-center gap-3 bg-amber-400 px-4 py-2 text-sm font-semibold text-black">
      <span>Preview mode — you are seeing unpublished drafts. Visitors still see the published website.</span>
      <a href={`/api/preview/exit?path=${encodeURIComponent(path)}`} className="rounded-full bg-black px-3 py-1 text-white hover:bg-black/80">
        Exit preview
      </a>
    </div>
  );
}
