"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/auth/guard";
import { getCurrentUser, logActivity, requirePermission } from "@/server/auth/people";
import {
  beginDirectUpload,
  deleteMediaFile,
  finishDirectUpload,
  listLibrary,
  replaceMediaFile,
  storageReady,
  updateMediaMeta,
  uploadMediaFile,
  type LibraryItem,
  type UploadPlan,
} from "@/server/media/store";

const fail = (e: unknown, msg: string) => ({ ok: false as const, message: e instanceof Error ? e.message : msg });
const meName = async () => (await getCurrentUser())?.name ?? "Admin";

async function requireMediaManager() {
  await requireAdmin();
  await requirePermission("media.manage");
}

export async function getMedia(): Promise<{ ok: boolean; message?: string; items: LibraryItem[]; firebaseStorage?: boolean }> {
  try {
    await requireAdmin();
    await requirePermission("media.view");
    return { ok: true, items: await listLibrary(), firebaseStorage: await storageReady() };
  } catch (e) {
    return { ...fail(e, "Could not load the media library."), items: [] };
  }
}

export async function removeMedia(src: string): Promise<{ ok: boolean; message: string }> {
  try {
    await requireMediaManager();
    await deleteMediaFile(src);
    await logActivity("Deleted a file from the media library", "deleted");
    return { ok: true, message: "File deleted." };
  } catch (e) {
    return fail(e, "Delete failed.");
  }
}

export async function saveMediaMeta(src: string, patch: { alt?: string; title?: string; folder?: string }): Promise<{ ok: boolean; message: string }> {
  try {
    await requireMediaManager();
    await updateMediaMeta(src, patch);
    return { ok: true, message: "Details saved." };
  } catch (e) {
    return fail(e, "Saving failed.");
  }
}

/* ── Direct upload to Firebase Storage (any size up to the type's limit) ──────────────────────
 * The browser calls beginUpload, PUTs the file to the returned signed URL, then calls finishUpload.
 * When Storage isn't enabled, beginUpload answers mode "server" and the browser falls back to
 * uploadMedia / uploadImage / replaceMedia below (limited to 4 MB on Vercel).
 * See components/admin/uploadClient.ts.
 */

export async function beginUpload(file: { name: string; type: string; size: number }, opts: { imagesOnly?: boolean; replaceSrc?: string } = {}): Promise<({ ok: true } & UploadPlan) | { ok: false; message: string }> {
  try {
    await requireMediaManager();
    if (opts.imagesOnly && !file.type.startsWith("image/")) return { ok: false, message: "Please upload a JPG, PNG, WebP, AVIF, GIF or SVG image." };
    return { ok: true, ...(await beginDirectUpload(file, opts.replaceSrc)) };
  } catch (e) {
    return fail(e, "Upload failed.");
  }
}

export async function finishUpload(opts: { uploadId: string; name: string; folder?: string; replaceSrc?: string }): Promise<{ ok: boolean; message: string; src?: string; duplicate?: boolean }> {
  try {
    await requireMediaManager();
    const r = await finishDirectUpload({ uploadId: opts.uploadId, name: opts.name, folder: opts.folder ?? "uploads", by: await meName(), replaceSrc: opts.replaceSrc });
    if (opts.replaceSrc) {
      revalidatePath("/", "layout");
      await logActivity("Replaced a file in the media library", "updated");
      return { ok: true, message: "File replaced — every page using it now shows the new version.", src: r.src };
    }
    if (!r.duplicate) await logActivity(`Uploaded ${opts.name} to the media library`, "created");
    return { ok: true, message: r.duplicate ? `${opts.name} is already in the library (not uploaded twice).` : "Uploaded.", src: r.src, duplicate: r.duplicate };
  } catch (e) {
    return fail(e, "Upload failed.");
  }
}

/* ── Upload through the server (fallback without Firebase Storage) ─────────────────────────── */

/** Image upload used by image fields (images only). */
export async function uploadImage(form: FormData): Promise<{ ok: boolean; message: string; src?: string }> {
  try {
    await requireMediaManager();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return { ok: false, message: "Choose an image first." };
    if (!file.type.startsWith("image/")) return { ok: false, message: "Please upload a JPG, PNG, WebP, AVIF, GIF or SVG image." };
    const r = await uploadMediaFile(file, String(form.get("folder") ?? "uploads"), await meName());
    return { ok: true, message: r.duplicate ? "This image was already in the library — using the existing copy." : "Image uploaded.", src: r.src };
  } catch (e) {
    return fail(e, "Upload failed.");
  }
}

/** Media Library upload: images, documents (PDF/Office) and videos (MP4/WebM). */
export async function uploadMedia(form: FormData): Promise<{ ok: boolean; message: string; src?: string; duplicate?: boolean }> {
  try {
    await requireMediaManager();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return { ok: false, message: "Choose a file first." };
    const r = await uploadMediaFile(file, String(form.get("folder") ?? "uploads"), await meName());
    if (!r.duplicate) await logActivity(`Uploaded ${file.name} to the media library`, "created");
    return { ok: true, message: r.duplicate ? `${file.name} is already in the library (not uploaded twice).` : "Uploaded.", src: r.src, duplicate: r.duplicate };
  } catch (e) {
    return fail(e, "Upload failed.");
  }
}

export async function replaceMedia(form: FormData): Promise<{ ok: boolean; message: string }> {
  try {
    await requireMediaManager();
    const file = form.get("file");
    const src = String(form.get("src") ?? "");
    if (!(file instanceof File) || !file.size || !src) return { ok: false, message: "Choose a file first." };
    await replaceMediaFile(src, file, await meName());
    revalidatePath("/", "layout");
    await logActivity(`Replaced a file in the media library`, "updated");
    return { ok: true, message: "File replaced — every page using it now shows the new version." };
  } catch (e) {
    return fail(e, "Replace failed.");
  }
}
