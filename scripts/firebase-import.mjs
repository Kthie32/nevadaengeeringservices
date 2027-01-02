// One-time import into Firestore:
//  - private lists (messages, quotes, users, activity) → one collection each, one doc per record
//  - every other src/content/data/*.json (site, services, menus, pages…) → site_content/{name} (+ version 1)
// Usage:  npm run firebase:import            (skips a collection that already has data)
//         npm run firebase:import -- --force (overwrites docs with the same id)
// Reads the Firebase key from .env.local (FIREBASE_SERVICE_ACCOUNT, or FIREBASE_PROJECT_ID/CLIENT_EMAIL/PRIVATE_KEY).
import { readFile, readdir } from "node:fs/promises";
import { cert, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const force = process.argv.includes("--force");
let c;
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  const j = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  c = { projectId: j.project_id, clientEmail: j.client_email, privateKey: j.private_key };
} else if (process.env.FIREBASE_PROJECT_ID) {
  c = { projectId: process.env.FIREBASE_PROJECT_ID, clientEmail: process.env.FIREBASE_CLIENT_EMAIL, privateKey: (process.env.FIREBASE_PRIVATE_KEY ?? "").replace(/\\n/g, "\n") };
} else {
  console.error("No Firebase key found. Add FIREBASE_SERVICE_ACCOUNT to .env.local first.");
  process.exit(1);
}
const db = getFirestore(initializeApp({ credential: cert(c), projectId: c.projectId }));

for (const name of ["messages", "quotes", "users", "activity"]) {
  let list = [];
  try {
    list = JSON.parse(await readFile(new URL(`../src/content/data/${name}.json`, import.meta.url), "utf8"))[name] ?? [];
  } catch {
    console.log(`- ${name}: no local file, skipped`);
    continue;
  }
  const col = db.collection(name);
  if (!force && !(await col.limit(1).get()).empty) {
    console.log(`- ${name}: Firestore already has data, skipped (use --force to overwrite)`);
    continue;
  }
  for (let i = 0; i < list.length; i += 450) {
    const b = db.batch();
    list.slice(i, i + 450).forEach((r, j) => {
      const { id, ...rest } = r;
      b.set(col.doc(String(id ?? `r_${i + j}`)), { ...rest, _pos: i + j });
    });
    await b.commit();
  }
  console.log(`✓ ${name}: ${list.length} record(s) imported`);
}

// ── Public website content → site_content/{name} ───────────────────────────────────────────────
const PRIVATE = new Set(["messages", "quotes", "users", "activity"]);
const dir = new URL("../src/content/data/", import.meta.url);
for (const file of (await readdir(dir)).filter((f) => f.endsWith(".json")).sort()) {
  const name = file.replace(/\.json$/, "");
  if (PRIVATE.has(name)) continue;
  const ref = db.collection("site_content").doc(name);
  if (!force && (await ref.get()).exists) {
    console.log(`- site_content/${name}: already in Firestore, skipped`);
    continue;
  }
  const json = JSON.stringify(JSON.parse(await readFile(new URL(file, dir), "utf8")));
  const now = new Date().toISOString();
  const cur = (await ref.get()).get("version") ?? 0;
  const v = cur + 1;
  await ref.set({ json, version: v, updatedAt: now, updatedBy: "Import" });
  await ref.collection("versions").doc(String(v).padStart(6, "0")).set({ json, version: v, savedAt: now, savedBy: "Import", note: "Imported from src/content/data/" + file });
  console.log(`✓ site_content/${name}: imported (${json.length} bytes)`);
}
