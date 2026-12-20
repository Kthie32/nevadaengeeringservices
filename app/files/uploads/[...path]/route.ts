import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Serves documents and videos uploaded in the Media Library when they are stored on the site
 * itself (no Firebase Storage). Same idea as app/images/uploads: files added after the server
 * started are read from disk, or from GitHub in live-editing mode.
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
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(name) || name.includes("..") || !TYPES[ext]) return new Response("Not found", { status: 404 });
  const rel = `public/files/uploads/${name}`;
  let body: ArrayBuffer | Buffer | null = null;
  try {
    body = await fs.readFile(path.join(process.cwd(), rel));
  } catch {
    if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO) {
      const repoPath = path.posix.join(process.env.GITHUB_CONTENT_PATH ?? "", rel);
      const res = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPO}/contents/${repoPath}?ref=${encodeURIComponent(process.env.GITHUB_BRANCH || "main")}`, {
        headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github.raw+json", "User-Agent": "nevada-admin" },
        cache: "no-store",
      });
      if (res.ok) body = await res.arrayBuffer();
    }
  }
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": TYPES[ext],
      "Content-Disposition": ext === "pdf" || ext === "mp4" || ext === "webm" ? "inline" : `attachment; filename="${name}"`,
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
