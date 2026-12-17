import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Where admin edits are saved.
 *  - "github": GITHUB_TOKEN + GITHUB_REPO are set → each save is committed to the repo, and the host
 *    (e.g. Vercel) rebuilds the site automatically. Use this on the live site.
 *  - "local":  no GitHub settings, running on your own computer/server → files are written to disk.
 *  - "readonly": running on Vercel without GitHub settings → Vercel's disk is read-only, so saving
 *    is disabled with a clear message.
 */
export type StorageMode = "github" | "local" | "readonly";

export function storageMode(): StorageMode {
  if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO) return "github";
  if (process.env.VERCEL) return "readonly";
  return "local";
}

const DATA_DIR = "content/data";
const UPLOAD_DIR = "public/images/uploads";
const repoPath = (p: string) => path.posix.join(process.env.GITHUB_CONTENT_PATH ?? "", p);
const branch = () => process.env.GITHUB_BRANCH || "main";

async function github(url: string, init: RequestInit = {}) {
  const res = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPO}/contents/${url}`, {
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
  return res;
}

async function githubSha(p: string): Promise<string | undefined> {
  const res = await github(`${repoPath(p)}?ref=${encodeURIComponent(branch())}`);
  if (res.status === 404) return undefined;
  if (!res.ok) throw new Error(`GitHub read failed (${res.status}): ${await res.text()}`);
  return ((await res.json()) as { sha: string }).sha;
}

async function githubPut(p: string, base64: string, message: string) {
  const sha = await githubSha(p);
  const res = await github(repoPath(p), {
    method: "PUT",
    body: JSON.stringify({ message, content: base64, branch: branch(), ...(sha ? { sha } : {}) }),
  });
  if (!res.ok) throw new Error(`GitHub save failed (${res.status}): ${await res.text()}`);
}

/**
 * Private data = customer submissions and accounts (messages, quotes, users, activity). These hold
 * personal data, so they are NEVER written to GitHub (they are git-ignored) — only to the server's
 * own disk. On a read-only host (Vercel) they can't persist and need a real database instead.
 */
const PRIVATE = new Set(["messages", "quotes", "users", "activity"]);
export const isPrivateData = (name: string) => PRIVATE.has(name);

export async function readContent(name: string): Promise<unknown> {
  const file = `${DATA_DIR}/${name}.json`;
  if (PRIVATE.has(name)) {
    try {
      return JSON.parse(await fs.readFile(path.join(process.cwd(), file), "utf8"));
    } catch {
      return {}; // not created yet
    }
  }
  if (storageMode() === "github") {
    const res = await github(`${repoPath(file)}?ref=${encodeURIComponent(branch())}`, { headers: { Accept: "application/vnd.github.raw+json" } });
    if (res.ok) return JSON.parse(await res.text());
    // Fall back to the deployed copy if GitHub is unreachable.
  }
  return JSON.parse(await fs.readFile(path.join(process.cwd(), file), "utf8"));
}

export async function writeContent(name: string, data: unknown): Promise<void> {
  const file = `${DATA_DIR}/${name}.json`;
  const text = JSON.stringify(data, null, 2) + "\n";
  const mode = storageMode();
  if (PRIVATE.has(name)) {
    // Personal data: local disk only, never GitHub. Read-only hosts can't persist it.
    if (mode === "readonly") throw new Error("This server can't store submissions or accounts (its disk is read-only). Connect a database to use this feature on Vercel — see README.");
    await fs.writeFile(path.join(process.cwd(), file), text, "utf8");
    return;
  }
  if (mode === "readonly") throw new Error("Saving is not set up on this server yet. Add GITHUB_TOKEN and GITHUB_REPO (see README → Admin dashboard).");
  if (mode === "github") return githubPut(file, Buffer.from(text, "utf8").toString("base64"), `Admin: update ${name}`);
  await fs.writeFile(path.join(process.cwd(), file), text, "utf8");
}

/** Append one record to a private list file (e.g. messages/quotes). Best-effort: never throws. */
export async function appendPrivate(name: string, key: string, record: unknown): Promise<boolean> {
  try {
    const d = (await readContent(name)) as Record<string, unknown[]>;
    const list = Array.isArray(d[key]) ? d[key] : [];
    await writeContent(name, { ...d, [key]: [record, ...list] });
    return true;
  } catch {
    return false;
  }
}

/** Saves an uploaded image and returns its public path (e.g. /images/uploads/x.webp). */
export async function saveUpload(fileName: string, bytes: Buffer): Promise<string> {
  const mode = storageMode();
  if (mode === "readonly") throw new Error("Uploading is not set up on this server yet. Add GITHUB_TOKEN and GITHUB_REPO (see README → Admin dashboard).");
  const rel = `${UPLOAD_DIR}/${fileName}`;
  if (mode === "github") await githubPut(rel, bytes.toString("base64"), `Admin: upload ${fileName}`);
  else {
    await fs.mkdir(path.join(process.cwd(), UPLOAD_DIR), { recursive: true });
    await fs.writeFile(path.join(process.cwd(), rel), bytes);
  }
  return `/images/uploads/${fileName}`;
}
