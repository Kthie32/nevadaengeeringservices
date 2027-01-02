import "server-only";
import { unstable_cache } from "next/cache";
import { PUBLIC_DATASETS, setContent, type ContentBundle } from "@/content/live";
import { getDataset } from "@/server/content/datasets";
import { firebaseEnabled } from "@/server/firebase/app";
import { CONTENT_TAG } from "@/server/content/store";

/**
 * Loads the PUBLISHED website content from Firebase (Firestore `site_content`) into the content
 * modules — see content/live.ts. Cached under the "content" tag: every admin save calls
 * revalidateTag("content"), so the next page view shows the change (no rebuild).
 *
 * Call `await ensureContent()` at the top of every server entry point that shows content:
 * the root layout (covers all pages), generateMetadata, sitemap, route handlers and server actions.
 * A dataset that is not in Firestore yet falls back to the bundled JSON file.
 */
const loadPublished = unstable_cache(
  async (): Promise<Partial<ContentBundle>> => {
    const entries = await Promise.all(
      PUBLIC_DATASETS.map(async (name) => {
        try {
          return [name, await getDataset(name)] as const;
        } catch (err) {
          console.error(`[content] Could not load "${name}" from Firebase — using the bundled copy.`, err);
          return [name, null] as const;
        }
      }),
    );
    return Object.fromEntries(entries.filter(([, v]) => v !== null)) as Partial<ContentBundle>;
  },
  ["published-content-v1"],
  { tags: [CONTENT_TAG] },
);

export async function ensureContent(): Promise<void> {
  if (!firebaseEnabled()) return;
  setContent(await loadPublished());
}
