import "server-only";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { bundledDataset } from "@/content/data";
import { getDataset } from "@/server/content/datasets";
import { fileMode, readContent } from "@/server/content/store";
import { firebaseEnabled } from "@/server/firebase/app";

type Rd = { from: string; to: string; type?: string; active?: boolean };

/**
 * Looks up an admin-managed redirect for a path at request time, so redirects added in the dashboard
 * apply immediately (no rebuild needed). Runs in the Node runtime (used by the not-found page), not in
 * edge middleware, which uses the copy bundled at build time.
 *
 * Source: Firestore (live) when configured, the file on disk when running locally, otherwise the bundled
 * copy. GitHub is deliberately not queried here: every 404 would cost an API call, and in GitHub mode a
 * redirect change rebuilds the site anyway.
 */
async function loadRedirects(): Promise<Rd[]> {
  let data: unknown = null;
  if (firebaseEnabled()) data = await getDataset("redirects").catch(() => null);
  else if (fileMode() === "local") data = await readContent("redirects").catch(() => null);
  data ??= bundledDataset("redirects");
  return ((data as { redirects?: Rd[] } | null)?.redirects ?? []).filter((r) => r && typeof r.from === "string");
}

/**
 * Use instead of notFound() in pages: applies an admin-managed redirect for this address if there is
 * one (added after the last build, so middleware doesn't know it yet), otherwise shows the 404 page.
 *
 * This runs in the page rather than in not-found.tsx on purpose. Next.js renders a segment's
 * not-found component alongside its layout, so any request-time API there (headers()) would make
 * every page of the website dynamic.
 */
export async function notFoundOrRedirect(pathname: string): Promise<never> {
  const hit = await matchRedirect(pathname);
  if (hit) {
    if (hit.permanent) permanentRedirect(hit.to);
    redirect(hit.to);
  }
  notFound();
}

export async function matchRedirect(pathname: string): Promise<{ to: string; permanent: boolean } | null> {
  if (!pathname) return null;
  try {
    const key = pathname.replace(/\/+$/, "") || "/";
    const hit = (await loadRedirects()).find((r) => r.active !== false && (r.from.replace(/\/+$/, "") || "/") === key);
    if (hit && hit.to && hit.to !== pathname) return { to: hit.to, permanent: hit.type !== "temporary" };
  } catch {
    /* no data / parse error → no redirect */
  }
  return null;
}
