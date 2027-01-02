import { ALLOWED } from "@/lib/uploads";
import { beginUpload, finishUpload, replaceMedia, uploadImage, uploadMedia } from "@/server/actions/media";

/**
 * Uploads one file to the Media Library from the browser.
 *  - Firebase Storage enabled → the file goes STRAIGHT to Storage with a short-lived signed URL, so large
 *    files (up to 5 MB images, 15 MB documents, 40 MB videos) never pass through the server.
 *  - Otherwise → the file is sent to the server (Vercel limit: 4 MB per upload).
 * The server checks the type, size, content and permissions in both cases.
 */
export type UploadResult = { ok: boolean; message: string; src?: string; duplicate?: boolean };

export async function uploadFile(file: File, opts: { folder?: string; imagesOnly?: boolean; replaceSrc?: string } = {}): Promise<UploadResult> {
  const spec = ALLOWED[file.type];
  if (!spec || (opts.imagesOnly && spec.kind !== "image")) {
    return { ok: false, message: `${file.name}: this file type is not allowed. ${opts.imagesOnly ? "Use a JPG, PNG, WebP, AVIF, GIF or SVG image." : "Use JPG, PNG, WebP, AVIF, GIF, SVG, PDF, Word, Excel, PowerPoint, MP4 or WebM."}` };
  }
  // Size is checked by beginUpload (no file bytes are sent): only the server knows which limit applies
  // here, the file type's own or the 4 MB server cap when Firebase Storage is off.
  const plan = await beginUpload({ name: file.name, type: file.type, size: file.size }, { imagesOnly: opts.imagesOnly, replaceSrc: opts.replaceSrc });
  if (!plan.ok) return plan;

  if (plan.mode === "server") {
    const fd = new FormData();
    fd.set("file", file);
    if (opts.replaceSrc) {
      fd.set("src", opts.replaceSrc);
      return replaceMedia(fd);
    }
    fd.set("folder", opts.folder ?? "uploads");
    return opts.imagesOnly ? uploadImage(fd) : uploadMedia(fd);
  }

  let res: Response;
  try {
    res = await fetch(plan.url, { method: "PUT", headers: plan.headers, body: file });
  } catch {
    return { ok: false, message: `${file.name}: the upload couldn't reach Firebase Storage. Check your connection. If it keeps failing, the bucket's CORS settings may be missing (npm run firebase:storage-setup).` };
  }
  if (!res.ok) return { ok: false, message: `${file.name}: Firebase Storage refused the upload (${res.status}). ${res.status === 400 ? "The file may be larger than allowed." : "Please try again."}` };
  return finishUpload({ uploadId: plan.uploadId, name: file.name, folder: opts.folder, replaceSrc: opts.replaceSrc });
}
