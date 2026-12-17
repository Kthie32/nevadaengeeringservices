import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Serves images uploaded from the admin dashboard that the running server doesn't know about yet.
 * The production server only serves files that were in /public when it started (and on Vercel, until
 * the next deploy). Files that were there at start-up are still served directly — this route only
 * answers for uploads added afterwards: from disk locally, or from GitHub in live-editing mode.
 */

const TYPES: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", avif: "image/avif", svg: "image/svg+xml", gif: "image/gif" };

export async function GET(_req: Request, { params }: { params: { path: string[] } }) {
  const name = params.path.join("/");
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(name) || name.includes("..") || !TYPES[ext]) return new Response("Not found", { status: 404 });
  const rel = `public/images/uploads/${name}`;

  let body: ArrayBuffer | Buffer | null = null;
  try {
    body = await fs.readFile(path.join(process.cwd(), rel));
  } catch {
    if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO) {
      const repoPath = path.posix.join(process.env.GITHUB_CONTENT_PATH ?? "", rel);
      const res = await fetch(
        `https://api.github.com/repos/${process.env.GITHUB_REPO}/contents/${repoPath}?ref=${encodeURIComponent(process.env.GITHUB_BRANCH || "main")}`,
        {
          headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github.raw+json", "User-Agent": "nevada-admin" },
          cache: "no-store",
        },
      );
      if (res.ok) body = await res.arrayBuffer();
    }
  }
  if (!body) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": TYPES[ext],
      // Upload names include a unique suffix, so the content never changes for a given address.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      ...(ext === "svg" ? { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" } : {}),
    },
  });
}
