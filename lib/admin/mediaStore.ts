import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { getStorage } from "firebase-admin/storage";
import { getApps } from "firebase-admin/app";
import { firebaseEnabled, firestore } from "./firebase";
import { deleteMedia, listMedia, type MediaItem } from "./media";
import { fileMode, readContent, saveFile, writeContent } from "./store";

/**
 * MEDIA LIBRARY storage.
 *  - Files: Firebase Storage when the project's bucket exists (public/uploads/…, served with a
 *    download-token URL), otherwise the previous method (server disk locally / GitHub on Vercel).
 *  - Metadata (alt text, title, folder, size, type, fingerprint) lives in Firestore
 *    (site_content/media) — never the files themselves.
 *  - Uploads are type- and size-checked, SVGs are checked for scripts, and identical files are
 *    detected by their SHA-256 fingerprint so the same image is not stored twice.
 */

export type MediaKind = "image" | "document" | "video";
export type MediaMeta = { alt?: string; title?: string; folder?: string; kind?: MediaKind; type?: string; size?: number; hash?: string; uploadedAt?: string; uploadedBy?: string; name?: string };
export type LibraryItem = MediaItem & { kind: MediaKind; alt: string; title: string; uploadedAt?: string; storage: "firebase" | "site" };

export const ALLOWED: Record<string, { ext: string; kind: MediaKind; max: number }> = {
  "image/jpeg": { ext: "jpg", kind: "image", max: 5 },
  "image/png": { ext: "png", kind: "image", max: 5 },
  "image/webp": { ext: "webp", kind: "image", max: 5 },
  "image/avif": { ext: "avif", kind: "image", max: 5 },
  "image/gif": { ext: "gif", kind: "image", max: 5 },
  "image/svg+xml": { ext: "svg", kind: "image", max: 1 },
  "application/pdf": { ext: "pdf", kind: "document", max: 15 },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": { ext: "docx", kind: "document", max: 15 },
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": { ext: "xlsx", kind: "document", max: 15 },
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": { ext: "pptx", kind: "document", max: 15 },
  "video/mp4": { ext: "mp4", kind: "video", max: 40 },
  "video/webm": { ext: "webm", kind: "video", max: 40 },
};
const EXT_KIND: Record<string, MediaKind> = Object.fromEntries(Object.values(ALLOWED).map((a) => [a.ext, a.kind]));
EXT_KIND.jpeg = "image";
export const kindOf = (src: string): MediaKind => EXT_KIND[src.split("?")[0].split(".").pop()?.toLowerCase() ?? ""] ?? "image";

/* ── Firebase Storage (optional) ─────────────────────────────────────────────────────────── */

const bucketName = () => process.env.FIREBASE_STORAGE_BUCKET || (() => {
  try {
    const j = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT ?? "{}") as { project_id?: string };
    return j.project_id ? `${j.project_id}.firebasestorage.app` : process.env.FIREBASE_PROJECT_ID ? `${process.env.FIREBASE_PROJECT_ID}.firebasestorage.app` : "";
  } catch {
    return "";
  }
})();

let checked: { at: number; ok: boolean } | null = null;
/** True when Firebase Storage is enabled for the project (checked at most every 5 minutes). */
export async function storageReady(): Promise<boolean> {
  if (!firebaseEnabled() || !bucketName()) return false;
  if (checked && Date.now() - checked.at < 300_000) return checked.ok;
  try {
    firestore(); // initialises the Firebase app
    const [ok] = await getStorage(getApps()[0]).bucket(bucketName()).exists();
    checked = { at: Date.now(), ok };
  } catch {
    checked = { at: Date.now(), ok: false };
  }
  return checked.ok;
}
const bucket = () => (firestore(), getStorage(getApps()[0]).bucket(bucketName()));
const publicUrl = (objectPath: string, token: string) => `https://firebasestorage.googleapis.com/v0/b/${bucketName()}/o/${encodeURIComponent(objectPath)}?alt=media&token=${token}`;
const objectFromUrl = (src: string) => {
  const m = src.match(/^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/([^/]+)\/o\/([^?]+)/);
  return m && m[1] === bucketName() ? decodeURIComponent(m[2]) : null;
};

/* ── Metadata ─────────────────────────────────────────────────────────────────────────────── */

async function readMeta(): Promise<Record<string, MediaMeta>> {
  const d = (await readContent("media").catch(() => ({ items: {} }))) as { items?: Record<string, MediaMeta> };
  return d.items ?? {};
}
async function writeMeta(items: Record<string, MediaMeta>, note: string) {
  await writeContent("media", { items }, { note });
}

/* ── Validation ───────────────────────────────────────────────────────────────────────────── */

const SVG_DANGER = /<script|on[a-z]+\s*=|javascript:|<foreignObject|<iframe|<embed|<object|xlink:href\s*=\s*["']\s*(?!#)/i;

function check(file: File, bytes: Buffer) {
  const spec = ALLOWED[file.type];
  if (!spec) throw new Error(`${file.name}: this file type is not allowed. Use JPG, PNG, WebP, AVIF, GIF, SVG, PDF, Word, Excel, PowerPoint, MP4 or WebM.`);
  if (file.size > spec.max * 1024 * 1024) throw new Error(`${file.name}: too large — ${spec.kind}s can be up to ${spec.max} MB.`);
  const head = bytes.subarray(0, 12);
  const sig = head.toString("hex");
  const okSig =
    spec.ext === "jpg" ? sig.startsWith("ffd8ff") :
    spec.ext === "png" ? sig.startsWith("89504e47") :
    spec.ext === "gif" ? sig.startsWith("47494638") :
    spec.ext === "webp" ? head.subarray(0, 4).toString() === "RIFF" && head.subarray(8, 12).toString() === "WEBP" :
    spec.ext === "pdf" ? head.subarray(0, 4).toString() === "%PDF" :
    ["docx", "xlsx", "pptx"].includes(spec.ext) ? sig.startsWith("504b0304") :
    spec.ext === "webm" ? sig.startsWith("1a45dfa3") :
    spec.ext === "mp4" ? head.subarray(4, 8).toString() === "ftyp" :
    true;
  if (!okSig) throw new Error(`${file.name}: the file content doesn't match its type.`);
  if (spec.ext === "svg" && SVG_DANGER.test(bytes.toString("utf8"))) throw new Error(`${file.name}: this SVG contains scripts or external links and was blocked for safety.`);
  return spec;
}

const safeName = (n: string) => n.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "file";
const cleanFolder = (f: string) => f.replace(/[<>"]/g, "").trim().slice(0, 40) || "uploads";

/* ── Public API ───────────────────────────────────────────────────────────────────────────── */

export async function uploadMediaFile(file: File, folder: string, by: string): Promise<{ src: string; duplicate: boolean }> {
  const bytes = Buffer.from(await file.arrayBuffer());
  const spec = check(file, bytes);
  const hash = createHash("sha256").update(bytes).digest("hex");
  const meta = await readMeta();
  const dupe = Object.entries(meta).find(([, m]) => m.hash === hash);
  if (dupe) return { src: dupe[0], duplicate: true };

  const name = `${safeName(file.name)}-${Date.now().toString(36)}.${spec.ext}`;
  let src: string;
  if (await storageReady()) {
    const objectPath = `public/uploads/${name}`;
    const token = randomUUID();
    await bucket().file(objectPath).save(bytes, { contentType: file.type, resumable: false, metadata: { cacheControl: "public, max-age=31536000", metadata: { firebaseStorageDownloadTokens: token } } });
    src = publicUrl(objectPath, token);
  } else {
    src = await saveFile(spec.kind === "image" ? "public/images/uploads" : "public/files/uploads", name, bytes);
  }
  meta[src] = { alt: "", title: file.name.replace(/\.[^.]+$/, ""), folder: cleanFolder(folder), kind: spec.kind, type: file.type, size: file.size, hash, uploadedAt: new Date().toISOString(), uploadedBy: by, name };
  await writeMeta(meta, `Uploaded ${name}`);
  return { src, duplicate: false };
}

/** Replace a file's content but keep its address (so every page using it updates). */
export async function replaceMediaFile(src: string, file: File, by: string): Promise<void> {
  const bytes = Buffer.from(await file.arrayBuffer());
  const spec = check(file, bytes);
  const obj = objectFromUrl(src);
  const ext = (obj ?? src).split("?")[0].split(".").pop()?.toLowerCase();
  if (ext !== spec.ext && !(ext === "jpeg" && spec.ext === "jpg")) throw new Error(`Choose a .${ext} file to replace this one (the address must stay the same).`);
  if (obj) {
    const f = bucket().file(obj);
    const [md] = await f.getMetadata();
    await f.save(bytes, { contentType: file.type, resumable: false, metadata: { cacheControl: "public, max-age=300", metadata: md.metadata ?? {} } });
  } else {
    if (!/^\/(images|files)\/[a-z0-9/_.-]+$/i.test(src) || src.includes("..")) throw new Error("This file can't be replaced.");
    const rel = `public${src}`;
    await saveFile(path.posix.dirname(rel), path.posix.basename(rel), bytes);
  }
  const meta = await readMeta();
  meta[src] = { ...(meta[src] ?? {}), size: file.size, type: file.type, hash: createHash("sha256").update(bytes).digest("hex"), uploadedAt: new Date().toISOString(), uploadedBy: by };
  await writeMeta(meta, `Replaced ${path.posix.basename(obj ?? src)}`);
}

export async function updateMediaMeta(src: string, patch: { alt?: string; title?: string; folder?: string }): Promise<void> {
  const meta = await readMeta();
  meta[src] = {
    ...(meta[src] ?? {}),
    ...(patch.alt !== undefined ? { alt: patch.alt.replace(/[<>]/g, "").slice(0, 250) } : {}),
    ...(patch.title !== undefined ? { title: patch.title.replace(/[<>]/g, "").slice(0, 120) } : {}),
    ...(patch.folder !== undefined ? { folder: cleanFolder(patch.folder) } : {}),
  };
  await writeMeta(meta, "Updated media details");
}

export async function listLibrary(): Promise<LibraryItem[]> {
  const [site, meta] = await Promise.all([listMedia(), readMeta()]);
  const usedText = await usageText();
  const items: LibraryItem[] = site.map((m) => ({ ...m, kind: kindOf(m.src), alt: meta[m.src]?.alt ?? "", title: meta[m.src]?.title ?? "", folder: meta[m.src]?.folder ?? m.folder, uploadedAt: meta[m.src]?.uploadedAt, storage: "site" }));
  // Documents/videos stored on the site disk
  if (fileMode() === "local") {
    try {
      for (const n of await fs.readdir(path.join(process.cwd(), "public/files/uploads"))) {
        const src = `/files/uploads/${n}`;
        const st = await fs.stat(path.join(process.cwd(), "public/files/uploads", n));
        items.push({ src, name: n, folder: meta[src]?.folder ?? "uploads", size: st.size, usedIn: usedText.filter(([, t]) => t.includes(src)).map(([l]) => l), kind: kindOf(n), alt: meta[src]?.alt ?? "", title: meta[src]?.title ?? "", uploadedAt: meta[src]?.uploadedAt, storage: "site" });
      }
    } catch {
      /* folder not created yet */
    }
  }
  // Firebase Storage files (from metadata, so we keep their token URLs)
  for (const [src, m] of Object.entries(meta)) {
    if (!src.startsWith("https://firebasestorage.googleapis.com/")) continue;
    items.unshift({ src, name: m.name ?? "file", folder: m.folder ?? "uploads", size: m.size ?? 0, usedIn: usedText.filter(([, t]) => t.includes(src.split("?")[0])).map(([l]) => l), kind: m.kind ?? kindOf(m.name ?? ""), alt: m.alt ?? "", title: m.title ?? "", uploadedAt: m.uploadedAt, storage: "firebase" });
  }
  return items;
}

async function usageText(): Promise<[string, string][]> {
  const names: [string, string][] = [["pages", "Pages"], ["site", "Site text"], ["services", "Services"], ["products", "Products"], ["projects", "Projects"], ["news", "News"], ["team", "Team"], ["gallery", "Gallery"], ["testimonials", "Testimonials"], ["navigation", "Menus"]];
  return Promise.all(names.map(async ([n, l]) => [l, JSON.stringify(await readContent(n).catch(() => ({})))] as [string, string]));
}

export async function deleteMediaFile(src: string): Promise<void> {
  const items = await listLibrary();
  const item = items.find((i) => i.src === src);
  if (!item) throw new Error("That file no longer exists.");
  if (item.usedIn.length) throw new Error(`This file is still used in: ${item.usedIn.join(", ")}. Replace it there first.`);
  const obj = objectFromUrl(src);
  if (obj) await bucket().file(obj).delete({ ignoreNotFound: true });
  else if (src.startsWith("/files/uploads/") && /^\/files\/uploads\/[a-z0-9._-]+$/i.test(src)) await fs.unlink(path.join(process.cwd(), "public", src)).catch(() => undefined);
  else await deleteMedia(src);
  const meta = await readMeta();
  if (meta[src]) {
    delete meta[src];
    await writeMeta(meta, `Deleted ${item.name}`);
  }
}
