import "server-only";
import { firestore } from "@/server/firebase/app";

/**
 * PUBLIC website content in Firestore (site text, services, products, menus, pages, forms, settings…).
 *
 * Layout — collection `site_content`, one document per dataset (doc id = dataset name, e.g. "services"):
 *   { json: "<the dataset JSON as text>", version: 7, updatedAt, updatedBy }
 * and a sub-collection `site_content/{name}/versions` with one document per save (for history/restore).
 *
 * The JSON is stored as text on purpose: it keeps the exact shape of the src/content/data/*.json files
 * (Firestore can't store nested arrays) and each dataset is far below Firestore's 1 MB document limit.
 */

export const CONTENT_COLLECTION = "site_content";
const KEEP_VERSIONS = 40;

export type Version = { id: string; version: number; savedAt: string; savedBy: string; note: string; size: number };

export async function getDataset(name: string): Promise<unknown | null> {
  const snap = await firestore().collection(CONTENT_COLLECTION).doc(name).get();
  if (!snap.exists) return null;
  const json = snap.get("json");
  return typeof json === "string" ? JSON.parse(json) : null;
}

export async function saveDataset(name: string, data: unknown, savedBy = "System", note = "Saved"): Promise<void> {
  const db = firestore();
  const ref = db.collection(CONTENT_COLLECTION).doc(name);
  const json = JSON.stringify(data);
  const now = new Date().toISOString();
  const version = await db.runTransaction(async (tx) => {
    const cur = await tx.get(ref);
    const v = ((cur.exists ? cur.get("version") : 0) as number) + 1;
    tx.set(ref, { json, version: v, updatedAt: now, updatedBy: savedBy });
    tx.set(ref.collection("versions").doc(String(v).padStart(6, "0")), { json, version: v, savedAt: now, savedBy, note });
    return v;
  });
  // Trim old history (best-effort).
  if (version > KEEP_VERSIONS) {
    const old = await ref.collection("versions").orderBy("version").limit(version - KEEP_VERSIONS).get();
    const b = db.batch();
    old.docs.forEach((d) => b.delete(d.ref));
    await b.commit().catch(() => undefined);
  }
}

export async function listVersions(name: string): Promise<Version[]> {
  const snap = await firestore().collection(CONTENT_COLLECTION).doc(name).collection("versions").orderBy("version", "desc").limit(KEEP_VERSIONS).get();
  return snap.docs.map((d) => ({
    id: d.id,
    version: d.get("version") as number,
    savedAt: d.get("savedAt") as string,
    savedBy: d.get("savedBy") as string,
    note: d.get("note") as string,
    size: (d.get("json") as string)?.length ?? 0,
  }));
}

export async function getVersion(name: string, id: string): Promise<unknown | null> {
  const snap = await firestore().collection(CONTENT_COLLECTION).doc(name).collection("versions").doc(id).get();
  return snap.exists ? JSON.parse(snap.get("json") as string) : null;
}

