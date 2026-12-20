import { promises as fs } from "node:fs";
import path from "node:path";
import { getDataset } from "@/lib/admin/contentDb";
import { firebaseEnabled } from "@/lib/admin/firebase";

type Rd = { from: string; to: string; type?: string; active?: boolean };

/**
 * Looks up an admin-managed redirect for a path, reading content/data/redirects.json at request time
 * so redirects added in the dashboard apply immediately (no rebuild needed). Runs in the Node runtime
 * (used by the not-found page), not in edge middleware.
 */
export async function matchRedirect(pathname: string): Promise<{ to: string; permanent: boolean } | null> {
  if (!pathname) return null;
  try {
    // Firebase (live) when configured, otherwise the JSON file on disk.
    const fromDb = firebaseEnabled() ? ((await getDataset("redirects").catch(() => null)) as { redirects?: Rd[] } | null) : null;
    const data = fromDb ?? JSON.parse(await fs.readFile(path.join(process.cwd(), "content/data/redirects.json"), "utf8"));
    const list = (data.redirects ?? []) as Rd[];
    const key = pathname.replace(/\/+$/, "") || "/";
    const hit = list.find((r) => r.active !== false && (r.from.replace(/\/+$/, "") || "/") === key);
    if (hit && hit.to && hit.to !== pathname) return { to: hit.to, permanent: hit.type !== "temporary" };
  } catch {
    /* no file / parse error → no redirect */
  }
  return null;
}
