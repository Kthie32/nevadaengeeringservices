import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { bundledDataset } from "@/content/data";
import { readSession, SESSION_COOKIE } from "@/server/auth/session";
import { getDataset, saveDataset } from "@/server/content/datasets";
import { firebaseEnabled } from "@/server/firebase/app";
import { fbPrepend, fbReadList, fbTrim, fbWriteList, nextCounter } from "@/server/firebase/lists";
import { ghGetRaw, ghPut, githubEnabled } from "@/server/github";

/** Cache tag on every public page that shows CMS content — revalidated on each save so changes go live at once. */
export const CONTENT_TAG = "content";

/**
 * Where admin edits are saved:
 *  - "firebase": Firestore (FIREBASE_SERVICE_ACCOUNT set) → live on the website within seconds, no rebuild.
 *  - "github":   GITHUB_TOKEN + GITHUB_REPO set → each save is committed and the host rebuilds (≈1–2 min).
 *  - "local":    your own computer/server → the JSON files in src/content/data are written directly.
 *  - "readonly": a serverless host (Vercel, Netlify) with neither → its disk is read-only, saving is off.
 */
export type StorageMode = "firebase" | "github" | "local" | "readonly";

/** True on serverless hosts, whose disk is read-only and whose requests are limited to ~4.5 MB. */
export const isServerless = () => Boolean(process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);

/** Where CONTENT is saved. */
export function storageMode(): StorageMode {
  if (firebaseEnabled()) return "firebase";
  return fileMode();
}

/** Where site FILES (uploads not in Firebase Storage) are saved — independent of Firebase. */
export function fileMode(): Exclude<StorageMode, "firebase"> {
  if (githubEnabled()) return "github";
  return isServerless() ? "readonly" : "local";
}

/** Folder of the content JSON files, relative to the project root (also their path in the GitHub repo). */
export const DATA_DIR = "src/content/data";
const dataFile = (name: string) => `${DATA_DIR}/${name}.json`;
const onDisk = (rel: string) => path.join(process.cwd(), rel);

/**
 * Private data = customer submissions and accounts. These hold personal data, so they are NEVER
 * written to GitHub or bundled (they are git-ignored) — only Firestore, or the server's own disk.
 */
const PRIVATE = new Set(["messages", "quotes", "users", "activity"]);

/** Where private data lives: Firebase (Firestore) when configured, otherwise the local JSON files. */
export const privateStorage = (): "firebase" | "local" | "readonly" => (firebaseEnabled() ? "firebase" : fileMode() === "readonly" ? "readonly" : "local");

async function readDisk(rel: string): Promise<unknown | null> {
  try {
    return JSON.parse(await fs.readFile(onDisk(rel), "utf8"));
  } catch {
    return null;
  }
}

/**
 * Reads a dataset. Order:
 *   firebase → Firestore, then the bundled seed     github → GitHub, then the bundled seed
 *   local    → the file on disk, then the seed      readonly → the bundled seed
 * Throws for an unknown dataset that has never been saved (callers usually `.catch(() => ({}))`).
 */
export async function readContent(name: string): Promise<unknown> {
  if (PRIVATE.has(name)) {
    if (firebaseEnabled()) return fbReadList(name);
    return (await readDisk(dataFile(name))) ?? {}; // not created yet
  }
  if (firebaseEnabled()) {
    const d = await getDataset(name);
    if (d !== null) return d;
  } else {
    const mode = fileMode();
    if (mode === "github") {
      const raw = await ghGetRaw(dataFile(name));
      if (raw) return JSON.parse(Buffer.from(raw).toString("utf8"));
    } else if (mode === "local") {
      const d = await readDisk(dataFile(name));
      if (d !== null) return d;
    }
  }
  const seed = bundledDataset(name);
  if (seed !== null) return seed;
  throw new Error(`"${name}" has not been saved yet.`);
}

export async function writeContent(name: string, data: unknown, meta: { by?: string; note?: string } = {}): Promise<void> {
  const file = dataFile(name);
  const text = JSON.stringify(data, null, 2) + "\n";
  const mode = storageMode();
  if (PRIVATE.has(name)) {
    if (mode === "firebase") return fbWriteList(name, data);
    // Personal data: local disk only, never GitHub. Read-only hosts can't persist it.
    if (fileMode() === "readonly") throw new Error("This server can't store submissions or accounts (its disk is read-only). Connect Firebase (FIREBASE_SERVICE_ACCOUNT) — see docs/DEPLOYMENT.md.");
    await fs.writeFile(onDisk(file), text, "utf8");
    return;
  }
  if (mode === "firebase") {
    let by = meta.by;
    if (!by) {
      try {
        by = (await readSession(cookies().get(SESSION_COOKIE)?.value))?.email;
      } catch {
        /* not in a request */
      }
    }
    await saveDataset(name, data, by || "System", meta.note);
    try {
      revalidateTag(CONTENT_TAG);
    } catch {
      /* outside a request (scripts) */
    }
    return;
  }
  if (mode === "readonly") throw new Error("Saving is not set up on this server yet. Connect Firebase (FIREBASE_SERVICE_ACCOUNT), or add GITHUB_TOKEN and GITHUB_REPO — see docs/DEPLOYMENT.md.");
  if (mode === "github") return ghPut(file, Buffer.from(text, "utf8").toString("base64"), `Admin: update ${name}`);
  await fs.writeFile(onDisk(file), text, "utf8");
}

/**
 * Adds one record at the top of a private list (e.g. messages, quotes, activity). Best-effort: never throws.
 * With Firebase this is a single write (no full read/rewrite). `max` keeps only the newest records.
 */
export async function appendPrivate(name: string, record: Record<string, unknown>, opts: { max?: number } = {}): Promise<boolean> {
  try {
    if (PRIVATE.has(name) && firebaseEnabled()) {
      await fbPrepend(name, record);
      // Trimming costs a count() query, so do it occasionally rather than on every write.
      if (opts.max && Math.random() < 0.05) await fbTrim(name, opts.max);
      return true;
    }
    const d = (await readContent(name)) as Record<string, unknown[]>;
    const list = Array.isArray(d[name]) ? d[name] : [];
    const next = [record, ...list];
    await writeContent(name, { ...d, [name]: opts.max ? next.slice(0, opts.max) : next });
    return true;
  } catch (err) {
    console.error(`[store] Could not save to "${name}":`, err);
    return false;
  }
}

/**
 * The next quote reference (NES-0001, NES-0002 …). Never reuses a number, even after deletions:
 * Firebase uses an atomic counter (seeded from the highest reference so far); locally it is highest + 1.
 */
export async function nextQuoteRef(): Promise<string> {
  const highest = async () => {
    const d = (await readContent("quotes").catch(() => ({}))) as { quotes?: { ref?: string }[] };
    return (d.quotes ?? []).reduce((max, q) => Math.max(max, Number(/^NES-(\d+)$/.exec(String(q.ref ?? ""))?.[1] ?? 0)), 0);
  };
  const n = firebaseEnabled() ? await nextCounter("quotes", highest) : (await highest()) + 1;
  return `NES-${String(n).padStart(4, "0")}`;
}

/** Saves a file under public/<dir> (disk locally, GitHub in live mode) and returns its public path. */
export async function saveFile(relDir: string, fileName: string, bytes: Buffer): Promise<string> {
  const mode = fileMode();
  if (mode === "readonly") throw new Error("Uploading is not set up on this server yet. Enable Firebase Storage, or add GITHUB_TOKEN and GITHUB_REPO — see docs/DEPLOYMENT.md.");
  if (!/^public\/[a-z0-9/_-]+$/i.test(relDir) || relDir.includes("..") || !/^[a-z0-9][a-z0-9._-]*$/i.test(fileName)) throw new Error("Invalid file location.");
  const rel = `${relDir}/${fileName}`;
  if (mode === "github") await ghPut(rel, bytes.toString("base64"), `Admin: upload ${fileName}`);
  else {
    await fs.mkdir(onDisk(relDir), { recursive: true });
    await fs.writeFile(onDisk(rel), bytes);
  }
  return rel.replace(/^public/, "");
}
