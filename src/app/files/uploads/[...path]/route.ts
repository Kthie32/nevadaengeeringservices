import { serveSiteUpload } from "@/server/media/serve";

/**
 * /files/uploads/<name> for documents and videos uploaded in the Media Library when they are stored on
 * the website itself (no Firebase Storage). Same idea as app/images/uploads.
 */

const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  mp4: "video/mp4",
  webm: "video/webm",
};

export async function GET(_req: Request, { params }: { params: { path: string[] } }) {
  const name = params.path.join("/");
  return serveSiteUpload({
    folder: "public/files/uploads",
    name,
    types: TYPES,
    cacheControl: "public, max-age=300, s-maxage=3600",
    headers: (ext) => ({ "Content-Disposition": ["pdf", "mp4", "webm"].includes(ext) ? "inline" : `attachment; filename="${name}"` }),
  });
}
