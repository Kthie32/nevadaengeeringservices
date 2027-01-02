import "server-only";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

/**
 * Firebase (server only, via firebase-admin — the key never reaches the browser).
 *
 * Enabled when a service-account key is configured, either as
 *   FIREBASE_SERVICE_ACCOUNT = the whole service-account JSON (one line), or
 *   FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY.
 *
 *  - Firestore holds all website content (site_content) and the private data (messages, quotes, users, activity).
 *  - Storage (optional, needs the Blaze plan) holds Media Library files.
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

/** Which Firebase project and service account the key belongs to (neither is secret), or null. */
export function firebaseIdentity(): { projectId: string; clientEmail: string } | null {
  const c = creds();
  return c ? { projectId: c.projectId, clientEmail: c.clientEmail } : null;
}

// One app + Firestore instance per server process. Kept on globalThis because Next.js may load this
// module more than once (public site, admin, hot reload); settings() may only be called once per instance.
const g = globalThis as unknown as { __nevadaFirestore?: Firestore };

function app(): App {
  const existing = getApps()[0];
  if (existing) return existing;
  const c = creds();
  if (!c) throw new Error("Firebase is not configured (see .env.example → Firebase).");
  return initializeApp({ credential: cert(c), projectId: c.projectId });
}

export function firestore(): Firestore {
  if (g.__nevadaFirestore) return g.__nevadaFirestore;
  const db = getFirestore(app());
  try {
    db.settings({ ignoreUndefinedProperties: true });
  } catch {
    /* already configured by another copy of this module */
  }
  g.__nevadaFirestore = db;
  return db;
}

/* ── Storage bucket ──────────────────────────────────────────────────────────────────────────── */

/**
 * Candidate bucket names: FIREBASE_STORAGE_BUCKET if set, otherwise the two default names Firebase uses
 * (<project>.firebasestorage.app for projects created since late 2024, <project>.appspot.com before).
 */
function bucketCandidates(): string[] {
  const explicit = process.env.FIREBASE_STORAGE_BUCKET?.replace(/^gs:\/\//, "").trim();
  if (explicit) return [explicit];
  const id = creds()?.projectId;
  return id ? [`${id}.firebasestorage.app`, `${id}.appspot.com`] : [];
}

type Bucket = ReturnType<ReturnType<typeof getStorage>["bucket"]>;
let resolved: { at: number; name: string | null } | null = null;

/** The project's Storage bucket name, or null when Storage is not enabled (checked at most every 5 minutes). */
export async function storageBucketName(): Promise<string | null> {
  if (!firebaseEnabled()) return null;
  if (resolved && Date.now() - resolved.at < 300_000) return resolved.name;
  let name: string | null = null;
  for (const candidate of bucketCandidates()) {
    try {
      const [ok] = await getStorage(app()).bucket(candidate).exists();
      if (ok) {
        name = candidate;
        break;
      }
    } catch {
      /* no access / not found → try the next name */
    }
  }
  resolved = { at: Date.now(), name };
  return name;
}

/** The Storage bucket. Only call after storageBucketName() returned a name. */
export async function storageBucket(): Promise<Bucket> {
  const name = await storageBucketName();
  if (!name) throw new Error("Firebase Storage is not enabled for this project (Firebase console → Storage → Get started).");
  return getStorage(app()).bucket(name);
}
