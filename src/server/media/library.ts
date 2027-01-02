import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { collections } from "@/lib/admin/collections";
import { fileMode, readContent } from "@/server/content/store";
import { ghDelete, ghList } from "@/server/github";

/**
 * Files stored ON THE WEBSITE ITSELF (not in Firebase Storage):
 *   public/images/**        — built-in site images + admin image uploads (public/images/uploads)
 *   public/files/uploads/** — admin document/video uploads
 * Listed from GitHub in live-editing mode, otherwise from disk. On Vercel, public/images is traced into
 * the admin functions (next.config.mjs → outputFileTracingIncludes) so it can be listed there too.
 */
export type MediaItem = { src: string; folder: string; name: string; size: number; usedIn: string[] };

const IMAGE_EXT = /\.(webp|jpe?g|png|avif|svg|gif)$/i;
const FILE_EXT = /\.(pdf|docx|xlsx|pptx|mp4|webm)$/i;
const ROOTS = [
  { dir: "public/images", url: "/images", ext: IMAGE_EXT },
  { dir: "public/files/uploads", url: "/files/uploads", ext: FILE_EXT },
] as const;

async function walk(dir: string): Promise<{ rel: string; size: number }[]> {
  const out: { rel: string; size: number }[] = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)).map((f) => ({ rel: `${e.name}/${f.rel}`, size: f.size })));
    else out.push({ rel: e.name, size: (await fs.stat(full)).size });
  }
  return out;
}

/** Files as { src: "/images/…" | "/files/uploads/…", size }. */
async function listFiles(): Promise<{ src: string; size: number }[]> {
  const github = fileMode() === "github";
  const lists = await Promise.all(
    ROOTS.map(async (r) => {
      let files: { rel: string; size: number }[];
      try {
        files = github ? await ghList(r.dir) : await walk(path.join(process.cwd(), r.dir));
      } catch (err) {
        if (r.dir === "public/images") throw new Error(github ? (err as Error).message : "The image folder can't be read on this server.");
        files = []; // public/files/uploads doesn't exist until the first document upload
      }
      return files.filter((f) => r.ext.test(f.rel)).map((f) => ({ src: `${r.url}/${f.rel}`, size: f.size }));
    }),
  );
  return lists.flat();
}

/** Text of every dataset that can reference a file, with the dashboard label shown as "Used in". */
export async function usageSources(): Promise<[label: string, text: string][]> {
  const sources = [...collections.map((c) => [c.name, c.label] as const), ["pages", "Pages"] as const];
  return Promise.all(sources.map(async ([name, label]) => [label, JSON.stringify(await readContent(name).catch(() => ({})))] as [string, string]));
}

export const usedInFor = (src: string, sources: [string, string][]) => sources.filter(([, text]) => text.includes(src)).map(([label]) => label);

/**
 * Built-in images (everything in public/images outside uploads/) are referenced directly by the site's
 * code — logo, hero, page artwork — so they are never deletable from the library.
 */
const BUILT_IN = "Built-in website design";
const isBuiltIn = (src: string) => src.startsWith("/images/") && !src.startsWith("/images/uploads/");

export async function listMedia(sources?: [string, string][]): Promise<MediaItem[]> {
  const [files, usage] = await Promise.all([listFiles(), sources ?? usageSources()]);
  return files
    .map((f) => {
      const parts = f.src.split("/");
      const usedIn = [...usedInFor(f.src, usage), ...(isBuiltIn(f.src) ? [BUILT_IN] : [])];
      const folder = f.src.startsWith("/files/") ? "uploads" : parts.slice(2, -1).join("/") || "images";
      return { src: f.src, name: parts.at(-1) ?? f.src, folder, size: f.size, usedIn };
    })
    .sort((a, b) => (a.folder === "uploads" ? -1 : 0) - (b.folder === "uploads" ? -1 : 0) || a.folder.localeCompare(b.folder) || a.name.localeCompare(b.name));
}

/** Deletes an uploaded file that no content uses (GitHub in live-editing mode, otherwise disk). */
export async function deleteSiteFile(src: string): Promise<void> {
  const ok = /^\/(images|files)\/uploads\/[a-z0-9._-]+$/i.test(src) && !src.includes("..") && (IMAGE_EXT.test(src) || FILE_EXT.test(src));
  if (!ok) throw new Error("Only files uploaded through the Media Library can be deleted.");
  const mode = fileMode();
  if (mode === "readonly") throw new Error("Deleting is not set up on this server yet — see docs/DEPLOYMENT.md.");
  const rel = `public${src}`;
  if (mode === "github") return ghDelete(rel, `Admin: delete ${path.posix.basename(src)}`);
  await fs.unlink(path.join(process.cwd(), rel)).catch(() => undefined);
}
