import "server-only";
import { createHash, randomUUID } from "node:crypto";
import path from "node:path";
import { ALLOWED, formatSize, kindOf, SERVER_UPLOAD_MAX, type MediaKind } from "@/lib/uploads";
import { isServerless, readContent, saveFile, writeContent } from "@/server/content/store";
import { storageBucket, storageBucketName } from "@/server/firebase/app";
import { deleteSiteFile, listMedia, usageSources, usedInFor, type MediaItem } from "@/server/media/library";

/**
 * MEDIA LIBRARY storage.
 *  - Files: Firebase Storage when the project's bucket exists (public/uploads/…, served with a
 *    download-token URL), otherwise on the website itself (disk locally / GitHub in live mode).
 *  - Large files never pass through the server: the browser uploads them straight to Storage with a
 *    short-lived signed URL (beginDirectUpload → PUT → finishDirectUpload). Vercel limits requests to
 *    ~4.5 MB, so without Storage, uploads are capped at 4 MB.
 *  - Metadata (alt text, title, folder, size, type, fingerprints) lives in the "media" dataset.
 *  - Every file is type-, size- and content-checked; SVGs are checked for scripts; identical files are
 *    detected by fingerprint so the same file is not stored twice.
 */

export type { MediaKind };
export type MediaMeta = { alt?: string; title?: string; folder?: string; kind?: MediaKind; type?: string; size?: number; hash?: string; md5?: string; uploadedAt?: string; uploadedBy?: string; name?: string };
export type LibraryItem = MediaItem & { kind: MediaKind; alt: string; title: string; uploadedAt?: string; storage: "firebase" | "site" };

const MB = 1024 * 1024;
const TMP_PREFIX = "tmp/";
const UPLOADS_PREFIX = "public/uploads/";
const CACHE_NEW = "public, max-age=31536000, immutable"; // new uploads get a unique name
const CACHE_REPLACED = "public, max-age=300"; // replaced files keep their address, so cache briefly

/* ── Firebase Storage helpers ─────────────────────────────────────────────────────────────── */

/** True when Firebase Storage is enabled for the project (checked at most every 5 minutes). */
export const storageReady = async () => (await storageBucketName()) !== null;

const publicUrl = (bucket: string, objectPath: string, token: string) => `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(objectPath)}?alt=media&token=${token}`;

/** Object path + token of one of OUR Storage files, from its public URL (null for anything else). */
async function parseStorageUrl(src: string): Promise<{ object: string; token: string | null } | null> {
  const m = src.match(/^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/([^/]+)\/o\/([^?]+)(?:\?(.*))?$/);
  if (!m || m[1] !== (await storageBucketName())) return null;
  const object = decodeURIComponent(m[2]);
  if (!object.startsWith(UPLOADS_PREFIX) || object.includes("..")) return null;
  return { object, token: new URLSearchParams(m[3] ?? "").get("token") };
}

/* ── Metadata ─────────────────────────────────────────────────────────────────────────────── */

async function readMeta(): Promise<Record<string, MediaMeta>> {
  const d = (await readContent("media").catch(() => ({ items: {} }))) as { items?: Record<string, MediaMeta> };
  return d.items ?? {};
}
async function writeMeta(items: Record<string, MediaMeta>, note: string) {
  await writeContent("media", { items }, { note });
}
const findDuplicate = (meta: Record<string, MediaMeta>, fp: { hash?: string; md5?: string }) =>
  Object.entries(meta).find(([, m]) => (fp.hash && m.hash === fp.hash) || (fp.md5 && m.md5 === fp.md5))?.[0];

/* ── Validation ───────────────────────────────────────────────────────────────────────────── */

const SVG_DANGER = /<script|on[a-z]+\s*=|javascript:|<foreignObject|<iframe|<embed|<object|xlink:href\s*=\s*["']\s*(?!#)/i;

/** Type check, then type + size check (both before any bytes are read). */
function typeSpec(name: string, type: string) {
  const spec = ALLOWED[type];
  if (!spec) throw new Error(`${name}: this file type is not allowed. Use JPG, PNG, WebP, AVIF, GIF, SVG, PDF, Word, Excel, PowerPoint, MP4 or WebM.`);
  return spec;
}

function specFor(name: string, type: string, size: number) {
  const spec = typeSpec(name, type);
  if (size > spec.max * MB) throw new Error(`${name}: too large — ${spec.kind}s can be up to ${spec.max} MB.`);
  return spec;
}

/** Content check: the first bytes must match the declared type; SVGs may not contain scripts. */
function checkContent(name: string, spec: (typeof ALLOWED)[string], head: Buffer, svgText?: string) {
  const sig = head.subarray(0, 12).toString("hex");
  const ok =
    spec.ext === "jpg" ? sig.startsWith("ffd8ff") :
    spec.ext === "png" ? sig.startsWith("89504e47") :
    spec.ext === "gif" ? sig.startsWith("47494638") :
    spec.ext === "webp" ? head.subarray(0, 4).toString() === "RIFF" && head.subarray(8, 12).toString() === "WEBP" :
    spec.ext === "pdf" ? head.subarray(0, 4).toString() === "%PDF" :
    ["docx", "xlsx", "pptx"].includes(spec.ext) ? sig.startsWith("504b0304") :
    spec.ext === "webm" ? sig.startsWith("1a45dfa3") :
    spec.ext === "mp4" ? head.subarray(4, 8).toString() === "ftyp" :
    true;
  if (!ok) throw new Error(`${name}: the file content doesn't match its type.`);
  if (spec.ext === "svg" && SVG_DANGER.test(svgText ?? "")) throw new Error(`${name}: this SVG contains scripts or external links and was blocked for safety.`);
}

const safeName = (n: string) => n.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "file";
const cleanFolder = (f: string) => f.replace(/[<>"]/g, "").trim().slice(0, 40) || "uploads";
const uniqueName = (original: string, ext: string) => `${safeName(original)}-${Date.now().toString(36)}.${ext}`;
const titleOf = (original: string) => original.replace(/\.[^.]+$/, "").slice(0, 120);

/** Largest file the server itself may receive here (Vercel: ~4.5 MB per request). */
const serverMax = (specMaxMb: number) => (isServerless() ? Math.min(specMaxMb * MB, SERVER_UPLOAD_MAX) : specMaxMb * MB);

/* ── Direct uploads (browser → Firebase Storage) ──────────────────────────────────────────── */

export type UploadPlan =
  | { mode: "direct"; url: string; headers: Record<string, string>; uploadId: string }
  | { mode: "server"; maxBytes: number };

/**
 * Step 1: decides how a file is uploaded. With Firebase Storage the browser gets a signed URL (valid
 * 10 minutes) to PUT the file into tmp/ — Storage enforces the size limit too. Without Storage the
 * file goes through the server and must fit its limit.
 */
export async function beginDirectUpload(file: { name: string; type: string; size: number }, replaceSrc?: string): Promise<UploadPlan> {
  const spec = typeSpec(file.name, file.type);
  const usesStorage = replaceSrc ? Boolean(await parseStorageUrl(replaceSrc)) : await storageReady();
  if (!usesStorage) {
    // Report whichever limit actually applies here: the server cap (Vercel) or the file type's own.
    const maxBytes = serverMax(spec.max);
    if (file.size > maxBytes && maxBytes < spec.max * MB) {
      throw new Error(`${file.name} is ${formatSize(file.size)}. Without Firebase Storage, files can be up to ${formatSize(maxBytes)} on this server — enable Firebase Storage (see docs/DEPLOYMENT.md) to upload larger files.`);
    }
    specFor(file.name, file.type, file.size);
    return { mode: "server", maxBytes };
  }
  specFor(file.name, file.type, file.size);
  const uploadId = randomUUID();
  const range = `0,${spec.max * MB}`;
  const [url] = await (await storageBucket()).file(TMP_PREFIX + uploadId).getSignedUrl({
    version: "v4",
    action: "write",
    expires: Date.now() + 10 * 60 * 1000,
    contentType: file.type,
    extensionHeaders: { "x-goog-content-length-range": range },
  });
  return { mode: "direct", url, uploadId, headers: { "Content-Type": file.type, "x-goog-content-length-range": range } };
}

/**
 * Step 2 (after the browser's PUT): checks the uploaded file, then moves it to its public address with
 * a download token. A replacement keeps the same address and token, so every page using it updates.
 * Anything that fails a check is deleted.
 */
export async function finishDirectUpload(opts: { uploadId: string; name: string; folder: string; by: string; replaceSrc?: string }): Promise<{ src: string; duplicate: boolean }> {
  if (!/^[0-9a-f-]{36}$/i.test(opts.uploadId)) throw new Error("Invalid upload.");
  const bucket = await storageBucket();
  const tmp = bucket.file(TMP_PREFIX + opts.uploadId);
  const [exists] = await tmp.exists();
  if (!exists) throw new Error(`${opts.name}: the upload didn't arrive. Please try again.`);
  try {
    const [md] = await tmp.getMetadata();
    const type = String(md.contentType ?? "");
    const size = Number(md.size ?? 0);
    const spec = specFor(opts.name, type, size);
    const [head] = await tmp.download({ start: 0, end: 15 });
    const svgText = spec.ext === "svg" ? (await tmp.download())[0].toString("utf8") : undefined;
    checkContent(opts.name, spec, head, svgText);
    const md5 = md.md5Hash ? String(md.md5Hash) : undefined;

    const meta = await readMeta();
    let src: string;
    if (opts.replaceSrc) {
      const target = await parseStorageUrl(opts.replaceSrc);
      if (!target) throw new Error("This file can't be replaced.");
      const ext = target.object.split(".").pop()?.toLowerCase();
      if (ext !== spec.ext) throw new Error(`Choose a .${ext} file to replace this one (the address must stay the same).`);
      const token = target.token ?? randomUUID();
      await tmp.copy(bucket.file(target.object), { contentType: type, cacheControl: CACHE_REPLACED, metadata: { firebaseStorageDownloadTokens: token } });
      src = opts.replaceSrc;
      meta[src] = { ...(meta[src] ?? {}), size, type, md5, hash: undefined, uploadedAt: new Date().toISOString(), uploadedBy: opts.by };
      await writeMeta(meta, `Replaced ${path.posix.basename(target.object)}`);
    } else {
      const dupe = md5 ? findDuplicate(meta, { md5 }) : undefined;
      if (dupe) return { src: dupe, duplicate: true }; // tmp copy is removed below
      const name = uniqueName(opts.name, spec.ext);
      const token = randomUUID();
      await tmp.copy(bucket.file(UPLOADS_PREFIX + name), { contentType: type, cacheControl: CACHE_NEW, metadata: { firebaseStorageDownloadTokens: token } });
      src = publicUrl(bucket.name, UPLOADS_PREFIX + name, token);
      meta[src] = { alt: "", title: titleOf(opts.name), folder: cleanFolder(opts.folder), kind: spec.kind, type, size, md5, uploadedAt: new Date().toISOString(), uploadedBy: opts.by, name };
      await writeMeta(meta, `Uploaded ${name}`);
    }
    return { src, duplicate: false };
  } finally {
    await tmp.delete({ ignoreNotFound: true }).catch(() => undefined);
  }
}

/* ── Uploads through the server (files up to 4 MB on Vercel) ──────────────────────────────── */

const fingerprints = (bytes: Buffer) => ({
  hash: createHash("sha256").update(bytes).digest("hex"),
  md5: createHash("md5").update(bytes).digest("base64"), // same format as Storage's md5Hash
});

export async function uploadMediaFile(file: File, folder: string, by: string): Promise<{ src: string; duplicate: boolean }> {
  const spec = specFor(file.name, file.type, file.size);
  if (file.size > serverMax(spec.max)) throw new Error(`${file.name} is too large to upload through the server (max ${formatSize(serverMax(spec.max))}).`);
  const bytes = Buffer.from(await file.arrayBuffer());
  checkContent(file.name, spec, bytes.subarray(0, 16), spec.ext === "svg" ? bytes.toString("utf8") : undefined);
  const fp = fingerprints(bytes);
  const meta = await readMeta();
  const dupe = findDuplicate(meta, fp);
  if (dupe) return { src: dupe, duplicate: true };

  const name = uniqueName(file.name, spec.ext);
  let src: string;
  if (await storageReady()) {
    const bucket = await storageBucket();
    const token = randomUUID();
    await bucket.file(UPLOADS_PREFIX + name).save(bytes, { contentType: file.type, resumable: false, metadata: { cacheControl: CACHE_NEW, metadata: { firebaseStorageDownloadTokens: token } } });
    src = publicUrl(bucket.name, UPLOADS_PREFIX + name, token);
  } else {
    src = await saveFile(spec.kind === "image" ? "public/images/uploads" : "public/files/uploads", name, bytes);
  }
  meta[src] = { alt: "", title: titleOf(file.name), folder: cleanFolder(folder), kind: spec.kind, type: file.type, size: file.size, ...fp, uploadedAt: new Date().toISOString(), uploadedBy: by, name };
  await writeMeta(meta, `Uploaded ${name}`);
  return { src, duplicate: false };
}

/** Replace a file's content but keep its address (so every page using it updates). */
export async function replaceMediaFile(src: string, file: File, by: string): Promise<void> {
  const spec = specFor(file.name, file.type, file.size);
  if (file.size > serverMax(spec.max)) throw new Error(`${file.name} is too large to upload through the server (max ${formatSize(serverMax(spec.max))}).`);
  const bytes = Buffer.from(await file.arrayBuffer());
  checkContent(file.name, spec, bytes.subarray(0, 16), spec.ext === "svg" ? bytes.toString("utf8") : undefined);
  const target = await parseStorageUrl(src);
  const ext = (target?.object ?? src).split("?")[0].split(".").pop()?.toLowerCase();
  if (ext !== spec.ext && !(ext === "jpeg" && spec.ext === "jpg")) throw new Error(`Choose a .${ext} file to replace this one (the address must stay the same).`);
  if (target) {
    const f = (await storageBucket()).file(target.object);
    const [md] = await f.getMetadata();
    await f.save(bytes, { contentType: file.type, resumable: false, metadata: { cacheControl: CACHE_REPLACED, metadata: md.metadata ?? {} } });
  } else {
    if (!/^\/(images|files)\/uploads\/[a-z0-9._-]+$/i.test(src) || src.includes("..")) throw new Error("Only files uploaded through the Media Library can be replaced.");
    const rel = `public${src}`;
    await saveFile(path.posix.dirname(rel), path.posix.basename(rel), bytes);
  }
  const meta = await readMeta();
  meta[src] = { ...(meta[src] ?? {}), size: file.size, type: file.type, ...fingerprints(bytes), uploadedAt: new Date().toISOString(), uploadedBy: by };
  await writeMeta(meta, `Replaced ${path.posix.basename(target?.object ?? src)}`);
}

/* ── Library ──────────────────────────────────────────────────────────────────────────────── */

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
  const [sources, meta] = await Promise.all([usageSources(), readMeta()]);
  const site = await listMedia(sources);
  const items: LibraryItem[] = site.map((m) => ({
    ...m,
    kind: kindOf(m.src),
    alt: meta[m.src]?.alt ?? "",
    title: meta[m.src]?.title ?? "",
    folder: meta[m.src]?.folder ?? m.folder,
    uploadedAt: meta[m.src]?.uploadedAt,
    storage: "site",
  }));
  // Firebase Storage files come from the metadata, so we keep their token URLs.
  for (const [src, m] of Object.entries(meta)) {
    if (!src.startsWith("https://firebasestorage.googleapis.com/")) continue;
    items.unshift({ src, name: m.name ?? "file", folder: m.folder ?? "uploads", size: m.size ?? 0, usedIn: usedInFor(src.split("?")[0], sources), kind: m.kind ?? kindOf(m.name ?? ""), alt: m.alt ?? "", title: m.title ?? "", uploadedAt: m.uploadedAt, storage: "firebase" });
  }
  return items;
}

export async function deleteMediaFile(src: string): Promise<void> {
  const item = (await listLibrary()).find((i) => i.src === src);
  if (!item) throw new Error("That file no longer exists.");
  if (item.usedIn.length) throw new Error(`This file is still used in: ${item.usedIn.join(", ")}. Replace it there first.`);
  const target = await parseStorageUrl(src);
  if (target) await (await storageBucket()).file(target.object).delete({ ignoreNotFound: true });
  else await deleteSiteFile(src);
  const meta = await readMeta();
  if (meta[src]) {
    delete meta[src];
    await writeMeta(meta, `Deleted ${item.name}`);
  }
}
