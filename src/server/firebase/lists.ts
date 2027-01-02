import "server-only";
import { firestore } from "./app";

/**
 * PRIVATE data lists in Firestore: messages, quotes, users, activity.
 *
 * Layout: one collection per dataset (e.g. "messages"), one document per record (doc id = record.id).
 * Each doc also stores `_pos` so the list comes back in the order it was saved (newest = lowest).
 * Counters (e.g. the next quote reference) live in the `counters` collection.
 */

type Rec = Record<string, unknown> & { id?: string };
const BATCH = 450; // Firestore allows 500 writes per batch.
const newId = () => `r_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

/** The whole list, wrapped like the JSON files: messages → { messages: [...] }. */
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
  const items = list.map((r) => ({ ...r, id: String(r.id ?? newId()) }));
  const pos = assignPositions(items.map((r) => old.get(r.id)?._pos as number | undefined)) ?? items.map((_, i) => i);

  const ops: ((b: FirebaseFirestore.WriteBatch) => void)[] = [];
  const keep = new Set<string>();
  items.forEach((r, i) => {
    keep.add(r.id);
    const { id, ...fields } = r;
    const next = { ...fields, _pos: pos[i] };
    const prev = old.get(id);
    if (!prev || JSON.stringify(sortKeys(prev)) !== JSON.stringify(sortKeys(next))) ops.push((b) => b.set(col.doc(id), next));
  });
  for (const id of old.keys()) if (!keep.has(id)) ops.push((b) => b.delete(col.doc(id)));
  await commitInBatches(ops);
}

/** Adds one record at the top of the list without touching the others (safe for concurrent writes). */
export async function fbPrepend(name: string, record: Rec): Promise<void> {
  const col = firestore().collection(name);
  const first = await col.orderBy("_pos").limit(1).get();
  const top = first.empty ? 0 : (first.docs[0].data()._pos as number);
  const { id, ...fields } = record;
  await col.doc(String(id ?? newId())).set({ ...fields, _pos: top - 1 });
}

/** Deletes the oldest records so at most `max` remain. Uses a count() aggregation (cheap), not a full read. */
export async function fbTrim(name: string, max: number): Promise<void> {
  const col = firestore().collection(name);
  const count = (await col.count().get()).data().count;
  if (count <= max) return;
  const oldest = await col.orderBy("_pos", "desc").limit(count - max).get();
  await commitInBatches(oldest.docs.map((d) => (b: FirebaseFirestore.WriteBatch) => b.delete(d.ref)));
}

/**
 * Atomically increments counters/{key} and returns the new value. On first use the counter starts from
 * `initial()` (e.g. the highest reference already issued), so numbering continues where it left off.
 */
export async function nextCounter(key: string, initial: () => Promise<number>): Promise<number> {
  const db = firestore();
  const ref = db.collection("counters").doc(key);
  const seed = (await ref.get()).exists ? 0 : await initial();
  return db.runTransaction(async (tx) => {
    const cur = await tx.get(ref);
    const value = (cur.exists ? Number(cur.get("value")) || 0 : seed) + 1;
    tx.set(ref, { value, updatedAt: new Date().toISOString() });
    return value;
  });
}

async function commitInBatches(ops: ((b: FirebaseFirestore.WriteBatch) => void)[]): Promise<void> {
  for (let i = 0; i < ops.length; i += BATCH) {
    const b = firestore().batch();
    ops.slice(i, i + BATCH).forEach((op) => op(b));
    await b.commit();
  }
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
