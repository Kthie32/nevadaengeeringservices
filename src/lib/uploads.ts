/**
 * Upload rules shared by the browser (pre-checks, messages) and the server (enforcement).
 * No server-only imports — safe in client components.
 */

export type MediaKind = "image" | "document" | "video";

/** Allowed Media Library file types, with their extension, kind and size limit in MB. */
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

const EXT_KIND: Record<string, MediaKind> = { ...Object.fromEntries(Object.values(ALLOWED).map((a) => [a.ext, a.kind])), jpeg: "image" };
export const kindOf = (src: string): MediaKind => EXT_KIND[src.split("?")[0].split(".").pop()?.toLowerCase() ?? ""] ?? "image";

/**
 * Largest file that may go THROUGH the server (server actions). Vercel rejects request bodies over
 * 4.5 MB, so 4 MB leaves room for the form encoding. Larger Media Library files go straight to
 * Firebase Storage instead (see server/media/store.ts → beginDirectUpload).
 */
export const SERVER_UPLOAD_MAX = 4 * 1024 * 1024;

/** Total attachment size allowed on the public quote and contact forms (they go through the server). */
export const FORM_ATTACHMENTS_MAX = SERVER_UPLOAD_MAX;

export const formatSize = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace(/\.0$/, "")} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
