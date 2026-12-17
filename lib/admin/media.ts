import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { collections } from "./collections";
import { readContent, storageMode } from "./store";

/** Every image under public/images, with where it is used in the content. */
export type MediaItem = { src: string; folder: string; name: string; size: number; usedIn: string[] };

const IMAGE_EXT = /\.(webp|jpe?g|png|avif|svg|gif)$/i;
const PUBLIC_IMAGES = "public/images";
const repoPath = (p: string) => path.posix.join(process.env.GITHUB_CONTENT_PATH ?? "", p);
const branch = () => process.env.GITHUB_BRANCH || "main";

async function gh(url: string, init: RequestInit = {}) {
  return fetch(`https://api.github.com/repos/${process.env.GITHUB_REPO}/${url}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "nevada-admin",
      ...(init.headers ?? {}),
    },
  });
}

async function walk(dir: string): Promise<{ rel: string; size: number }[]> {
  const out: { rel: string; size: number }[] = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else if (IMAGE_EXT.test(e.name)) out.push({ rel: full, size: (await fs.stat(full)).size });
  }
  return out;
}

/** Files as { src: "/images/…", size, sha? }. */
async function listFiles(): Promise<{ src: string; size: number; sha?: string }[]> {
  if (storageMode() === "github") {
    const res = await gh(`git/trees/${encodeURIComponent(branch())}?recursive=1`);
    if (!res.ok) throw new Error(`Could not list images on GitHub (${res.status}).`);
    const prefix = repoPath(PUBLIC_IMAGES) + "/";
    const tree = ((await res.json()) as { tree: { path: string; type: string; size?: number; sha: string }[] }).tree;
    return tree
      .filter((t) => t.type === "blob" && t.path.startsWith(prefix) && IMAGE_EXT.test(t.path))
      .map((t) => ({ src: `/images/${t.path.slice(prefix.length)}`, size: t.size ?? 0, sha: t.sha }));
  }
  const root = path.join(process.cwd(), PUBLIC_IMAGES);
  try {
    return (await walk(root)).map((f) => ({ src: `/images/${path.relative(root, f.rel).split(path.sep).join("/")}`, size: f.size }));
  } catch {
    throw new Error("The image folder can't be read on this server. Add GITHUB_TOKEN and GITHUB_REPO to enable the media library (see README → Admin dashboard).");
  }
}

/** Map each image path to the dashboard sections whose content mentions it. */
async function usageMap(): Promise<Map<string, string[]>> {
  const map = new Map<string, string[]>();
  for (const c of collections) {
    const text = JSON.stringify(await readContent(c.name).catch(() => ({})));
    for (const m of text.matchAll(/\/images\/[^"\\]+/g)) {
      const list = map.get(m[0]) ?? [];
      if (!list.includes(c.label)) list.push(c.label);
      map.set(m[0], list);
    }
  }
  return map;
}

/** Images referenced directly in the site's code (logo etc.) — never deletable from the library. */
const CODE_IMAGES = ["/images/nevada-engineering-logo.png", "/images/hero-industrial-maintenance-technician.webp"];

export async function listMedia(): Promise<MediaItem[]> {
  const [files, usage] = await Promise.all([listFiles(), usageMap()]);
  return files
    .map((f) => {
      const parts = f.src.split("/");
      const usedIn = [...(usage.get(f.src) ?? []), ...(CODE_IMAGES.includes(f.src) ? ["Site design"] : [])];
      return { src: f.src, name: parts.at(-1) ?? f.src, folder: parts.slice(2, -1).join("/") || "images", size: f.size, usedIn };
    })
    .sort((a, b) => (a.folder === "uploads" ? -1 : 0) - (b.folder === "uploads" ? -1 : 0) || a.folder.localeCompare(b.folder) || a.name.localeCompare(b.name));
}

/** Deletes an image that no content uses. Only files inside public/images can be deleted. */
export async function deleteMedia(src: string): Promise<void> {
  if (!/^\/images\/[a-z0-9/_.-]+$/i.test(src) || src.includes("..") || !IMAGE_EXT.test(src)) throw new Error("That is not an image in the library.");
  const item = (await listMedia()).find((m) => m.src === src);
  if (!item) throw new Error("That image no longer exists.");
  if (item.usedIn.length) throw new Error(`This image is still used in: ${item.usedIn.join(", ")}. Replace it there first.`);
  const rel = `${PUBLIC_IMAGES}/${src.slice("/images/".length)}`;
  const mode = storageMode();
  if (mode === "readonly") throw new Error("Deleting is not set up on this server yet (see README → Admin dashboard).");
  if (mode === "github") {
    const file = (await listFiles()).find((f) => f.src === src);
    const res = await gh(`contents/${repoPath(rel)}`, {
      method: "DELETE",
      body: JSON.stringify({ message: `Admin: delete ${item.name}`, sha: file?.sha, branch: branch() }),
    });
    if (!res.ok) throw new Error(`GitHub delete failed (${res.status}).`);
    return;
  }
  await fs.unlink(path.join(process.cwd(), rel));
}
