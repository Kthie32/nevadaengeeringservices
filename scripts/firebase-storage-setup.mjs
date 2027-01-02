// One-time Firebase Storage setup for direct uploads from the admin Media Library.
//  1. Finds the project's bucket (FIREBASE_STORAGE_BUCKET, <project>.firebasestorage.app or <project>.appspot.com).
//  2. Sets the bucket's CORS rules so the browser may PUT files to signed upload URLs
//     (template: firebase/storage.cors.json; origins: NEXT_PUBLIC_SITE_URL, localhost and any --origin).
//  3. Adds a lifecycle rule that deletes abandoned uploads in tmp/ after one day.
//
// Usage:  npm run firebase:storage-setup
//         npm run firebase:storage-setup -- --origin https://my-preview.vercel.app --origin https://example.com
// Reads the Firebase key from .env.local (FIREBASE_SERVICE_ACCOUNT, or FIREBASE_PROJECT_ID/CLIENT_EMAIL/PRIVATE_KEY).
// Safe to run again: CORS is replaced, the lifecycle rule is added only once.
import { readFile } from "node:fs/promises";
import { cert, initializeApp } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";

let c;
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  const j = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  c = { projectId: j.project_id, clientEmail: j.client_email, privateKey: j.private_key };
} else if (process.env.FIREBASE_PROJECT_ID) {
  c = { projectId: process.env.FIREBASE_PROJECT_ID, clientEmail: process.env.FIREBASE_CLIENT_EMAIL, privateKey: (process.env.FIREBASE_PRIVATE_KEY ?? "").replace(/\\n/g, "\n") };
} else {
  console.error("No Firebase key found. Add FIREBASE_SERVICE_ACCOUNT to .env.local first (see docs/DEPLOYMENT.md).");
  process.exit(1);
}
const storage = getStorage(initializeApp({ credential: cert(c), projectId: c.projectId }));

// ── 1. Bucket ────────────────────────────────────────────────────────────────────────────────
const explicit = process.env.FIREBASE_STORAGE_BUCKET?.replace(/^gs:\/\//, "").trim();
const candidates = explicit ? [explicit] : [`${c.projectId}.firebasestorage.app`, `${c.projectId}.appspot.com`];
let bucket = null;
for (const name of candidates) {
  try {
    const b = storage.bucket(name);
    if ((await b.exists())[0]) {
      bucket = b;
      break;
    }
  } catch (err) {
    console.warn(`- ${name}: ${err.message}`);
  }
}
if (!bucket) {
  console.error(`No Storage bucket found (tried ${candidates.join(", ")}).`);
  console.error("Enable it first: Firebase console → Storage → Get started (needs the Blaze plan). Or set FIREBASE_STORAGE_BUCKET.");
  process.exit(1);
}
console.log(`✓ Bucket: ${bucket.name}`);

// ── 2. CORS ──────────────────────────────────────────────────────────────────────────────────
const template = JSON.parse(await readFile(new URL("../firebase/storage.cors.json", import.meta.url), "utf8"));
const extra = process.argv.flatMap((a, i, all) => (a === "--origin" && all[i + 1] ? [all[i + 1]] : []));
const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
const withWww = (u) => {
  try {
    const url = new URL(u);
    const host = url.hostname.startsWith("www.") ? url.hostname.slice(4) : `www.${url.hostname}`;
    return url.hostname.split(".").length >= 2 && !url.hostname.endsWith(".vercel.app") && url.hostname !== "localhost" ? [url.origin, `${url.protocol}//${host}`] : [url.origin];
  } catch {
    return [];
  }
};
const origins = [...new Set([...template.flatMap((r) => r.origin ?? []), ...(site ? withWww(site) : []), ...extra.flatMap(withWww)])];
const cors = template.map((r) => ({ ...r, origin: origins }));
await bucket.setCorsConfiguration(cors);
console.log(`✓ CORS: PUT allowed from ${origins.join(", ")}`);
if (!site) console.log("  (Tip: set NEXT_PUBLIC_SITE_URL in .env.local, or pass --origin https://your-domain, so the live site can upload.)");

// ── 3. Lifecycle: delete abandoned tmp/ uploads after 1 day ──────────────────────────────────
const [meta] = await bucket.getMetadata();
const rules = meta.lifecycle?.rule ?? [];
const hasTmpRule = rules.some((r) => r.action?.type === "Delete" && (r.condition?.matchesPrefix ?? []).includes("tmp/"));
if (hasTmpRule) console.log("✓ Lifecycle: tmp/ cleanup rule already present");
else {
  await bucket.addLifecycleRule({ action: { type: "Delete" }, condition: { age: 1, matchesPrefix: ["tmp/"] } });
  console.log("✓ Lifecycle: abandoned uploads in tmp/ are deleted after 1 day");
}
console.log("\nDone. Next: deploy the rules — npx firebase-tools deploy --only firestore,storage --project " + c.projectId);
