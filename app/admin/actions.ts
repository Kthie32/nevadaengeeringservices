"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, SESSION_HOURS, adminConfigured, checkOwner, createSessionToken, ownerEmail, verifyPassword, verifySessionToken } from "@/lib/admin/auth";
import { getCollection } from "@/lib/admin/collections";
import { deleteMediaFile, listLibrary, replaceMediaFile, storageReady, updateMediaMeta, uploadMediaFile, type LibraryItem } from "@/lib/admin/mediaStore";
import { getCurrentUser, logActivity, readUsers, requirePermission, writeUsers } from "@/lib/admin/people";
import { readContent, storageMode, writeContent } from "@/lib/admin/store";

async function requireAdmin() {
  if (!(await verifySessionToken(cookies().get(SESSION_COOKIE)?.value))) throw new Error("Your session has expired. Please log in again.");
}

export async function login(_: { error?: string } | undefined, form: FormData): Promise<{ error?: string }> {
  if (!adminConfigured()) return { error: "The admin password is not set. Add ADMIN_PASSWORD (8+ characters) to the server's environment variables." };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");

  let authedEmail: string | null = null;
  let who = "System Administrator";
  if (await checkOwner(email, password)) {
    authedEmail = email || ownerEmail() || "owner";
  } else {
    // Try an individual account (Users).
    const users = await readUsers();
    const u = users.find((x) => x.email.toLowerCase() === email);
    if (u && u.status !== "suspended" && (await verifyPassword(password, u.passwordHash))) {
      authedEmail = u.email.toLowerCase();
      who = u.name;
      u.status = "active";
      u.lastActive = new Date().toISOString();
      try {
        await writeUsers(users);
      } catch {
        /* read-only host */
      }
    }
  }
  if (!authedEmail) {
    await new Promise((r) => setTimeout(r, 900)); // slow down guessing
    return { error: "Wrong email or password. Please try again." };
  }
  cookies().set(SESSION_COOKIE, await createSessionToken(authedEmail), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
  await logActivity(`${who} signed in`, "signed in", who);
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  cookies().delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/** Every "href" anywhere in the content must be a real link (no empty or "#" links). */
function badLink(v: unknown): string | null {
  if (Array.isArray(v)) {
    for (const x of v) {
      const r = badLink(x);
      if (r !== null) return r;
    }
  } else if (v && typeof v === "object") {
    for (const [k, x] of Object.entries(v)) {
      if (k === "href" && (typeof x !== "string" || !/^(\/|https?:\/\/[^\s]+\.[^\s]+|mailto:|tel:)/.test(x.trim()))) return String(x);
      const r = badLink(x);
      if (r !== null) return r;
    }
  }
  return null;
}

/** Same shape check: every top-level key keeps its type (list vs group), and slugs stay unique. */
function validate(before: unknown, after: unknown): string | null {
  if (typeof after !== "object" || after === null || Array.isArray(after)) return "The content must be a group of fields.";
  const link = badLink(after);
  if (link !== null) return `The link "${link}" is not valid. Use a page address starting with "/" (e.g. /about) or a full web address starting with https://.`;
  const b = before as Record<string, unknown>;
  const a = after as Record<string, unknown>;
  for (const key of Object.keys(b)) {
    if (!(key in a)) return `"${key}" is missing.`;
    if (Array.isArray(b[key]) !== Array.isArray(a[key])) return `"${key}" has the wrong shape.`;
    if (Array.isArray(a[key])) {
      const slugs = (a[key] as { slug?: unknown }[]).map((x) => x?.slug).filter((s) => typeof s === "string") as string[];
      const empty = slugs.find((s) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s));
      if (empty !== undefined) return `Web address (slug) "${empty}" must be lowercase words joined by dashes, e.g. "steel-gate-fabrication".`;
      const dup = slugs.find((s, i) => slugs.indexOf(s) !== i);
      if (dup) return `Two items share the web address (slug) "${dup}". Each must be unique.`;
    }
  }
  return null;
}

export async function saveContent(name: string, json: string): Promise<{ ok: boolean; message: string }> {
  try {
    await requireAdmin();
    if (!getCollection(name)) return { ok: false, message: "Unknown section." };
    // Enforce the role's permission on the server (not just by hiding buttons).
    const perm: Record<string, string> = { site: "settings", contact: "settings", social: "settings", settings: "settings", navigation: "menus", templates: "pages" };
    await requirePermission(`${perm[name] ?? name}.manage`);
    if (json.length > 2_000_000) return { ok: false, message: "That content is too large to save." };
    const data = JSON.parse(json) as unknown;
    const problem = validate(await readContent(name), data);
    if (problem) return { ok: false, message: problem };
    await writeContent(name, data);
    revalidatePath("/", "layout");
    await logActivity(`Updated ${getCollection(name)?.label ?? name}`, "updated");
    const mode = storageMode();
    return {
      ok: true,
      message:
        mode === "firebase"
          ? "Saved and published — the website shows the change now."
          : mode === "github"
          ? "Saved. The live site will update in about 1–2 minutes, once the new version has been built."
          : process.env.NODE_ENV === "development"
            ? "Saved. Refresh the website to see your changes."
            : "Saved to the content files. Rebuild the site (npm run build, then npm start) to publish the changes.",
    };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Saving failed." };
  }
}

export async function getMedia(): Promise<{ ok: boolean; message?: string; items: LibraryItem[]; firebaseStorage?: boolean }> {
  try {
    await requireAdmin();
    await requirePermission("media.view");
    return { ok: true, items: await listLibrary(), firebaseStorage: await storageReady() };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Could not load the media library.", items: [] };
  }
}

export async function removeMedia(src: string): Promise<{ ok: boolean; message: string }> {
  try {
    await requireAdmin();
    await requirePermission("media.manage");
    await deleteMediaFile(src);
    await logActivity("Deleted a file from the media library", "deleted");
    return { ok: true, message: "File deleted." };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Delete failed." };
  }
}

const meName = async () => (await getCurrentUser())?.name ?? "Admin";

/** Image upload used by image fields (images only). */
export async function uploadImage(form: FormData): Promise<{ ok: boolean; message: string; src?: string }> {
  try {
    await requireAdmin();
    await requirePermission("media.manage");
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return { ok: false, message: "Choose an image first." };
    if (!file.type.startsWith("image/")) return { ok: false, message: "Please upload a JPG, PNG, WebP, AVIF, GIF or SVG image." };
    const r = await uploadMediaFile(file, String(form.get("folder") ?? "uploads"), await meName());
    return { ok: true, message: r.duplicate ? "This image was already in the library — using the existing copy." : "Image uploaded.", src: r.src };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Upload failed." };
  }
}

/** Media Library upload: images, documents (PDF/Office) and videos (MP4/WebM). */
export async function uploadMedia(form: FormData): Promise<{ ok: boolean; message: string; src?: string; duplicate?: boolean }> {
  try {
    await requireAdmin();
    await requirePermission("media.manage");
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return { ok: false, message: "Choose a file first." };
    const r = await uploadMediaFile(file, String(form.get("folder") ?? "uploads"), await meName());
    if (!r.duplicate) await logActivity(`Uploaded ${file.name} to the media library`, "created");
    return { ok: true, message: r.duplicate ? `${file.name} is already in the library (not uploaded twice).` : "Uploaded.", src: r.src, duplicate: r.duplicate };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Upload failed." };
  }
}

export async function replaceMedia(form: FormData): Promise<{ ok: boolean; message: string }> {
  try {
    await requireAdmin();
    await requirePermission("media.manage");
    const file = form.get("file");
    const src = String(form.get("src") ?? "");
    if (!(file instanceof File) || !file.size || !src) return { ok: false, message: "Choose a file first." };
    await replaceMediaFile(src, file, await meName());
    revalidatePath("/", "layout");
    await logActivity(`Replaced a file in the media library`, "updated");
    return { ok: true, message: "File replaced — every page using it now shows the new version." };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Replace failed." };
  }
}

export async function saveMediaMeta(src: string, patch: { alt?: string; title?: string; folder?: string }): Promise<{ ok: boolean; message: string }> {
  try {
    await requireAdmin();
    await requirePermission("media.manage");
    await updateMediaMeta(src, patch);
    return { ok: true, message: "Details saved." };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Saving failed." };
  }
}


