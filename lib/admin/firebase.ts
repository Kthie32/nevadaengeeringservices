import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

/**
 * Firebase (Firestore) storage for PRIVATE admin data: messages, quotes, users, activity.
 *
 * Enabled when a service-account key is configured, either as
 *   FIREBASE_SERVICE_ACCOUNT = the whole service-account JSON (one line), or
 *   FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY.
 * Runs on the server only (firebase-admin), so the key never reaches the browser.
 *
 * Layout: one Firestore collection per dataset (e.g. "messages"), one document per record (doc id =
 * record.id). Each doc also stores `_pos` so the list comes back in the same order it was saved.
 */

type Creds = { projectId: string; clientEmail: string; privateKey: string };

function creds(): Creds | null {
  const json = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (json) {
    try {
      const j = JSON.parse(json) as { project_id?: string; client_email?: string; private_key?: string };
      if (j.project_id && j.client_email && j.private_key) return { projectId: j.project_id, clientEmail: j.client_email, privateKey: j.private_key };
    } catch {
      console.error("[firebase] FIREBASE_SERVICE_ACCOUNT is not valid JSON.");
    }
  }
  const { FIREBASE_PROJECT_ID: projectId, FIREBASE_CLIENT_EMAIL: clientEmail, FIREBASE_PRIVATE_KEY: key } = process.env;
  if (projectId && clientEmail && key) return { projectId, clientEmail, privateKey: key.replace(/\\n/g, "\n") };
  return null;
}

export const firebaseEnabled = () => creds() !== null;

// One Firestore instance per server process. Kept on globalThis because Next.js loads this module
// separately for the public site and the admin (and again on hot reload); settings() may only be
// called once per instance, so a module-level variable would crash the second copy.
const g = globalThis as unknown as { __nevadaFirestore?: Firestore };
export function firestore(): Firestore {
  if (g.__nevadaFirestore) return g.__nevadaFirestore;
  const c = creds();
  if (!c) throw new Error("Firebase is not configured (see .env.example → Firebase).");
  const app: App = getApps()[0] ?? initializeApp({ credential: cert(c), projectId: c.projectId });
  const db = getFirestore(app);
  try {
    db.settings({ ignoreUndefinedProperties: true });
  } catch {
    /* already configured by another copy of this module */
  }
  g.__nevadaFirestore = db;
  return db;
}

/** The key inside the JSON wrapper, e.g. messages → { messages: [...] }. Dataset name = key for all private data. */
type Rec = Record<string, unknown> & { id?: string };
const BATCH = 450; // Firestore allows 500 writes per batch.

export async function fbReadList(name: string): Promise<Record<string, unknown>> {
  const snap = await firestore().collection(name).orderBy("_pos").get();
  const list = snap.docs.map((d) => {
    const { _pos, ...rest } = d.data();
    void _pos;
    return { id: d.id, ...rest };
  });
  return { [name]: list };
}

/**
 * Saves the full list, writing only what changed: new/edited records are set, records no longer in
 * the list are deleted. Order is kept with `_pos` (prepended items get lower numbers).
 */
export async function fbWriteList(name: string, data: unknown): Promise<void> {
  const list = ((data as Record<string, unknown>)?.[name] ?? []) as Rec[];
  if (!Array.isArray(list)) throw new Error(`Expected { ${name}: [...] }`);
  const col = firestore().collection(name);
  const snap = await col.get();
  const old = new Map(snap.docs.map((d) => [d.id, d.data()]));

  // Give every record an id, then decide positions: keep old positions while they stay increasing,
  // otherwise renumber everything (a reorder).
  const items = list.map((r) => ({ ...r, id: String(r.id ?? `r_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`) }));
  let pos = assignPositions(items.map((r) => (old.get(r.id)?._pos as number | undefined)));
  if (!pos) pos = items.map((_, i) => i);

  const ops: ((b: FirebaseFirestore.WriteBatch) => void)[] = [];
  const keep = new Set<string>();
  items.forEach((r, i) => {
    keep.add(r.id);
    const { id, ...fields } = r;
    const next = { ...fields, _pos: pos![i] };
    const prev = old.get(id);
    if (!prev || JSON.stringify(sortKeys(prev)) !== JSON.stringify(sortKeys(next))) ops.push((b) => b.set(col.doc(id), next));
  });
  for (const id of old.keys()) if (!keep.has(id)) ops.push((b) => b.delete(col.doc(id)));

  for (let i = 0; i < ops.length; i += BATCH) {
    const b = firestore().batch();
    ops.slice(i, i + BATCH).forEach((op) => op(b));
    await b.commit();
  }
}

/** Adds one record at the top of the list without touching the others (safe for concurrent form submissions). */
export async function fbPrepend(name: string, record: Rec): Promise<void> {
  const col = firestore().collection(name);
  const first = await col.orderBy("_pos").limit(1).get();
  const top = first.empty ? 0 : (first.docs[0].data()._pos as number);
  const { id, ...fields } = record;
  await col.doc(String(id ?? `r_${Date.now().toString(36)}`)).set({ ...fields, _pos: top - 1 });
}

/** Keeps existing positions where they are still in order; fills new items in between. null = needs renumbering. */
function assignPositions(old: (number | undefined)[]): number[] | null {
  const out: number[] = [];
  let prev = -Infinity;
  for (let i = 0; i < old.length; i++) {
    const p = old[i];
    if (p !== undefined) {
      if (p <= prev) return null;
      out.push(p);
      prev = p;
      continue;
    }
    // New item: place it between prev and the next existing position.
    const next = old.slice(i + 1).find((x) => x !== undefined);
    const lo = prev === -Infinity ? (next ?? 0) - (old.length + 1) : prev;
    const hi = next ?? lo + 2;
    const v = (lo + hi) / 2;
    if (!(v > prev) || (next !== undefined && !(v < next))) return null;
    out.push(v);
    prev = v;
  }
  return out;
}

function sortKeys(o: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
}
