import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { ghGetRaw } from "@/server/github";

/**
 * Serves a file uploaded to the website itself (public/images/uploads or public/files/uploads) that the
 * running deployment doesn't contain yet. Files that were in public/ at build time are served directly
 * by the host and never reach this code. Reads the disk first (local), then GitHub (live-editing mode).
 */
export async function serveSiteUpload(opts: { folder: "public/images/uploads" | "public/files/uploads"; name: string; types: Record<string, string>; cacheControl: string; headers?: (ext: string) => Record<string, string> }): Promise<Response> {
  const ext = opts.name.split(".").pop()?.toLowerCase() ?? "";
  if (!/^[a-z0-9][a-z0-9._-]*$/i.test(opts.name) || opts.name.includes("..") || !opts.types[ext]) return new Response("Not found", { status: 404 });
  const rel = `${opts.folder}/${opts.name}`;

  let body: ArrayBuffer | Buffer | null = await fs.readFile(path.join(process.cwd(), rel)).catch(() => null);
  body ??= await ghGetRaw(rel);
  if (!body) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": opts.types[ext],
      "Cache-Control": opts.cacheControl,
      "X-Content-Type-Options": "nosniff",
      ...(opts.headers?.(ext) ?? {}),
    },
  });
}
