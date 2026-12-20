import { NextResponse, type NextRequest } from "next/server";
import redirectsData from "@/content/data/redirects.json";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/admin/auth";

/** Admin-managed redirects (Website → Redirects), bundled at build; edits apply after the next build. */
const REDIRECTS = new Map(
  (redirectsData.redirects as { from: string; to: string; type: string; active: boolean }[])
    .filter((r) => r.active && r.from && r.to)
    .map((r) => [r.from.replace(/\/$/, "") || "/", { to: r.to, status: r.type === "temporary" ? 307 : 308 }]),
);

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // 1) Admin-managed redirects.
  const hit = REDIRECTS.get(pathname.replace(/\/$/, "") || "/");
  if (hit && hit.to !== pathname) {
    const url = req.nextUrl.clone();
    if (/^https?:\/\//.test(hit.to)) return NextResponse.redirect(hit.to, hit.status);
    url.pathname = hit.to;
    return NextResponse.redirect(url, hit.status);
  }

  // 2) Admin auth (every /admin page except the login screen).
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname === "/admin/login") return NextResponse.next();
    if (await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value)) {
      // Tell the admin layout which screen is requested (for its permission check).
      const h = new Headers(req.headers);
      h.set("x-pathname", pathname);
      const res = NextResponse.next({ request: { headers: h } });
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      res.headers.set("Cache-Control", "no-store");
      return res;
    }
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  // Pass the path to the app so the not-found page can apply newly-added redirects at request time.
  const headers = new Headers(req.headers);
  headers.set("x-pathname", pathname);
  return NextResponse.next({ request: { headers } });
}

// Run on all pages (so redirects work), but skip Next internals and static assets.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|robots.txt|sitemap.xml).*)"],
};
