import "server-only";
import path from "node:path";

/**
 * GitHub "live editing" client (fallback storage when Firebase is not used for a dataset or file).
 *
 * Enabled when GITHUB_TOKEN + GITHUB_REPO are set. Each save is committed to the repository; for content
 * JSON the host (Vercel) rebuilds the site. Uploaded files are also served straight from GitHub by
 * app/images/uploads and app/files/uploads until the next deploy contains them.
 */

export const githubEnabled = () => Boolean(process.env.GITHUB_TOKEN && process.env.GITHUB_REPO);

const branch = () => process.env.GITHUB_BRANCH || "main";
/** Repo path of a project file (GITHUB_CONTENT_PATH = the website's folder inside the repo, if not the root). */
export const repoPath = (p: string) => path.posix.join(process.env.GITHUB_CONTENT_PATH ?? "", p);

async function gh(url: string, init: RequestInit = {}): Promise<Response> {
  return fetch(`https://api.github.com/repos/${process.env.GITHUB_REPO}/${url}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "nevada-admin",
      ...(init.headers ?? {}),
    },
  });
}

const contentsUrl = (p: string) => `contents/${repoPath(p)}`;
const onBranch = () => `?ref=${encodeURIComponent(branch())}`;

/** Raw bytes of a project file, or null when it doesn't exist (or GitHub is unreachable). */
export async function ghGetRaw(p: string): Promise<ArrayBuffer | null> {
  if (!githubEnabled()) return null;
  try {
    const res = await gh(contentsUrl(p) + onBranch(), { headers: { Accept: "application/vnd.github.raw+json" } });
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

async function ghSha(p: string): Promise<string | undefined> {
  const res = await gh(contentsUrl(p) + onBranch());
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`GitHub read failed (${res.status}): ${await res.text()}`);
  return ((await res.json()) as { sha: string }).sha;
}

/** Creates or updates a project file in one commit. */
export async function ghPut(p: string, base64: string, message: string): Promise<void> {
  const sha = await ghSha(p);
  const res = await gh(contentsUrl(p), {
    method: "PUT",
    body: JSON.stringify({ message, content: base64, branch: branch(), ...(sha ? { sha } : {}) }),
  });
  if (!res.ok) throw new Error(`GitHub save failed (${res.status}): ${await res.text()}`);
}

/** Deletes a project file in one commit (no-op when it is already gone). */
export async function ghDelete(p: string, message: string): Promise<void> {
  const sha = await ghSha(p);
  if (!sha) return;
  const res = await gh(contentsUrl(p), { method: "DELETE", body: JSON.stringify({ message, sha, branch: branch() }) });
  if (!res.ok) throw new Error(`GitHub delete failed (${res.status}).`);
}

/** Every file under a project folder (e.g. "public/images") as paths relative to that folder. */
export async function ghList(folder: string): Promise<{ rel: string; size: number }[]> {
  const res = await gh(`git/trees/${encodeURIComponent(branch())}?recursive=1`);
  if (!res.ok) throw new Error(`Could not list files on GitHub (${res.status}).`);
  const prefix = repoPath(folder).replace(/\/?$/, "/");
  const tree = ((await res.json()) as { tree: { path: string; type: string; size?: number }[] }).tree;
  return tree.filter((t) => t.type === "blob" && t.path.startsWith(prefix)).map((t) => ({ rel: t.path.slice(prefix.length), size: t.size ?? 0 }));
}
