import { serveSiteUpload } from "@/server/media/serve";

/**
 * /images/uploads/<name> for images uploaded from the admin AFTER this deployment was built (from disk
 * locally, or from GitHub in live-editing mode). Images already in the deployment are served directly
 * from public/ and never reach this route.
 */

const TYPES: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", avif: "image/avif", svg: "image/svg+xml", gif: "image/gif" };

export async function GET(_req: Request, { params }: { params: { path: string[] } }) {
  return serveSiteUpload({
    folder: "public/images/uploads",
    name: params.path.join("/"),
    types: TYPES,
    // Upload names have a unique suffix. s-maxage lets Vercel's CDN keep it, so GitHub is asked only once.
    cacheControl: "public, max-age=86400, s-maxage=31536000",
    headers: (ext): Record<string, string> => (ext === "svg" ? { "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox" } : {}),
  });
}
