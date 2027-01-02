import "server-only";
import { firebaseIdentity, firestore, storageBucketName } from "@/server/firebase/app";
import { fileMode, isServerless, storageMode } from "@/server/content/store";
import { SERVER_UPLOAD_MAX, formatSize } from "@/lib/uploads";

/**
 * What the website is connected to, for the admin dashboard: which Firebase project and service account
 * the key belongs to, whether Firestore and Storage answer, and where content and uploads are saved.
 * Never returns secrets (no keys or tokens).
 */
export type Check = { label: string; value: string; state: "ok" | "warn" | "off"; note?: string; href?: string };

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timed out")), ms))]);

/** Firestore answers? One small read (at most one document). */
async function firestoreCheck(): Promise<{ ok: boolean; message: string; badKey?: boolean }> {
  try {
    await withTimeout(firestore().collection("site_content").limit(1).get(), 6000);
    return { ok: true, message: "Connected" };
  } catch (e) {
    const code = (e as { code?: number }).code;
    const msg = e instanceof Error ? e.message : String(e);
    if (code === 16 || /UNAUTHENTICATED|invalid_grant|invalid_client|account not found/i.test(msg)) {
      return { ok: false, badKey: true, message: "Google rejected the key (it may have been deleted or pasted incompletely). Create a new key in Firebase console → Project settings → Service accounts, and replace FIREBASE_SERVICE_ACCOUNT." };
    }
    if (code === 5 || /does not exist|NOT_FOUND/i.test(msg)) return { ok: false, message: "No Firestore database yet — Firebase console → Firestore Database → Create database." };
    if (code === 7 || /PERMISSION_DENIED/i.test(msg)) return { ok: false, message: "The key has no access — give the service account the Cloud Datastore User role, or create a new key." };
    if (/API has not been used|disabled/i.test(msg)) return { ok: false, message: "The Firestore API is turned off for this project — enable it in Google Cloud console." };
    if (/timed out/.test(msg)) return { ok: false, message: "Firestore didn't answer within 6 seconds." };
    return { ok: false, message: msg.slice(0, 160) };
  }
}

export async function connectionStatus(): Promise<Check[]> {
  const id = firebaseIdentity();
  const checks: Check[] = [];
  let firestoreOk = true;

  if (!id) {
    checks.push({
      label: "Firebase",
      value: "Not connected",
      state: "warn",
      note: "No FIREBASE_SERVICE_ACCOUNT on this server, so content is saved to GitHub or not at all. See docs/DEPLOYMENT.md.",
    });
  } else {
    const [fs, bucket] = await Promise.all([firestoreCheck(), storageBucketName().catch(() => null)]);
    firestoreOk = fs.ok;
    checks.push({ label: "Firebase project", value: id.projectId, state: "ok", href: `https://console.firebase.google.com/project/${encodeURIComponent(id.projectId)}/overview` });
    checks.push({ label: "Service account", value: id.clientEmail, state: fs.badKey ? "warn" : "ok", note: "The key the website uses. Find it in Firebase console → Project settings → Service accounts." });
    checks.push({ label: "Firestore", value: fs.ok ? "Connected" : "Not working", state: fs.ok ? "ok" : "warn", note: fs.ok ? "Website content and form submissions are saved here." : fs.message });
    checks.push(
      bucket
        ? { label: "Firebase Storage", value: bucket, state: "ok", note: "Media Library uploads go straight here." }
        : { label: "Firebase Storage", value: "Off", state: "off", note: "Storage needs the Blaze plan. Uploads use the option below instead." }
    );
  }

  const mode = storageMode();
  checks.push({
    label: "Content saved to",
    value: { firebase: "Firestore", github: "GitHub", local: "This computer (src/content/data)", readonly: "Nowhere — saving is off" }[mode],
    state: mode === "readonly" || (mode === "firebase" && !firestoreOk) ? "warn" : "ok",
  });

  const files = fileMode();
  const repo = process.env.GITHUB_REPO;
  const serverCap = isServerless() ? ` (up to ${formatSize(SERVER_UPLOAD_MAX)} each)` : "";
  checks.push({
    label: "Uploads without Storage",
    value: files === "github" ? `GitHub — ${repo}${process.env.GITHUB_BRANCH ? ` (${process.env.GITHUB_BRANCH})` : ""}` : files === "local" ? "This computer (public/)" : "Nowhere — uploads are off",
    state: files === "readonly" ? "warn" : "ok",
    note: files === "readonly" ? "Add Firebase Storage or the GITHUB_* settings to allow uploads." : `Used when Firebase Storage is off${serverCap}.`,
  });

  const email = Boolean(process.env.RESEND_API_KEY && process.env.MAIL_FROM);
  checks.push({
    label: "Email notifications",
    value: email ? `On — from ${process.env.MAIL_FROM}` : "Off",
    state: email ? "ok" : "off",
    note: email ? undefined : "Form submissions are still saved; add RESEND_API_KEY and MAIL_FROM to be emailed about them.",
  });

  if (process.env.VERCEL) {
    const sha = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);
    checks.push({ label: "Hosting", value: `Vercel — ${process.env.VERCEL_ENV ?? "unknown"}${process.env.VERCEL_REGION ? `, ${process.env.VERCEL_REGION}` : ""}${sha ? `, commit ${sha}` : ""}`, state: "ok" });
  } else if (process.env.NETLIFY) {
    checks.push({ label: "Hosting", value: "Netlify", state: "ok" });
  }
  return checks;
}
