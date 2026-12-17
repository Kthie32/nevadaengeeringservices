"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, SESSION_HOURS, adminConfigured, checkOwner, createSessionToken, ownerEmail, verifyPassword, verifySessionToken } from "@/lib/admin/auth";
import { getCollection } from "@/lib/admin/collections";
import { deleteMedia, listMedia, type MediaItem } from "@/lib/admin/media";
import { newId, RESERVED_SLUGS, slugify, type Page } from "@/lib/admin/pageSections";
import { logActivity, readUsers, writeUsers } from "@/lib/admin/people";
import { readContent, saveUpload, storageMode, writeContent } from "@/lib/admin/store";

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
        mode === "github"
          ? "Saved. The live site will update in about 1–2 minutes, once the new version has been built."
          : process.env.NODE_ENV === "development"
            ? "Saved. Refresh the website to see your changes."
            : "Saved to the content files. Rebuild the site (npm run build, then npm start) to publish the changes.",
    };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Saving failed." };
  }
}

export async function getMedia(): Promise<{ ok: boolean; message?: string; items: MediaItem[] }> {
  try {
    await requireAdmin();
    return { ok: true, items: await listMedia() };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Could not load the media library.", items: [] };
  }
}

export async function removeMedia(src: string): Promise<{ ok: boolean; message: string }> {
  try {
    await requireAdmin();
    await deleteMedia(src);
    return { ok: true, message: "Image deleted." };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Delete failed." };
  }
}

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/svg+xml": "svg" };

export async function uploadImage(form: FormData): Promise<{ ok: boolean; message: string; src?: string }> {
  try {
    await requireAdmin();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size) return { ok: false, message: "Choose an image first." };
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return { ok: false, message: "Please upload a JPG, PNG, WebP, AVIF or SVG image." };
    if (file.size > 5 * 1024 * 1024) return { ok: false, message: "That image is over 5 MB. Please resize it (under 500 KB is ideal) and try again." };
    const base = file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "image";
    const name = `${base}-${Date.now().toString(36)}.${ext}`;
    const src = await saveUpload(name, Buffer.from(await file.arrayBuffer()));
    return { ok: true, message: "Image uploaded.", src };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Upload failed." };
  }
}

/* ───────────────────────── Pages (Website → Pages) ───────────────────────── */

async function readPages(): Promise<Page[]> {
  const d = (await readContent("pages").catch(() => ({ pages: [] }))) as { pages?: Page[] };
  return Array.isArray(d.pages) ? d.pages : [];
}
async function writePages(pages: Page[]): Promise<void> {
  await writeContent("pages", { pages });
  revalidatePath("/", "layout");
}

export async function createPage(): Promise<{ ok: boolean; id?: string; message?: string }> {
  try {
    await requireAdmin();
    const pages = await readPages();
    let slug = "new-page";
    for (let i = 2; RESERVED_SLUGS.has(slug) || pages.some((p) => p.slug === slug); i++) slug = `new-page-${i}`;
    const page: Page = {
      id: newId(),
      slug,
      title: "Untitled page",
      status: "draft",
      updatedAt: new Date().toISOString(),
      seo: { title: "", description: "" },
      sections: [{ id: newId(), type: "pageHeader", data: { heading: "Untitled page", intro: "" } }],
    };
    await writePages([page, ...pages]);
    await logActivity("Created a new page", "created");
    return { ok: true, id: page.id };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Could not create the page." };
  }
}

export async function savePage(id: string, json: string): Promise<{ ok: boolean; message: string; slug?: string }> {
  try {
    await requireAdmin();
    if (json.length > 3_000_000) return { ok: false, message: "That page is too large to save." };
    const incoming = JSON.parse(json) as Partial<Page>;
    const pages = await readPages();
    const i = pages.findIndex((p) => p.id === id);
    if (i < 0) return { ok: false, message: "That page no longer exists." };

    const title = (incoming.title ?? "").trim() || "Untitled page";
    let slug = slugify(incoming.slug ?? "") || slugify(title) || "page";
    if (RESERVED_SLUGS.has(slug)) return { ok: false, message: `"/${slug}" is used by a built-in page. Choose another web address.` };
    if (pages.some((p) => p.id !== id && p.slug === slug)) return { ok: false, message: `Another page already uses "/${slug}". Choose a unique web address.` };
    const status = incoming.status === "published" ? "published" : "draft";

    pages[i] = {
      ...pages[i],
      title,
      slug,
      status,
      seo: { title: incoming.seo?.title ?? "", description: incoming.seo?.description ?? "" },
      sections: Array.isArray(incoming.sections) ? incoming.sections : pages[i].sections,
      updatedAt: new Date().toISOString(),
    };
    await writePages(pages);
    revalidatePath(`/${slug}`);
    await logActivity(status === "published" ? `Published page “${title}”` : `Saved page “${title}”`, status === "published" ? "published" : "updated");
    return { ok: true, slug, message: status === "published" ? "Published. The page is live (after the next build on the live site)." : "Draft saved." };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Saving failed." };
  }
}

export async function duplicatePage(id: string): Promise<{ ok: boolean; id?: string; message?: string }> {
  try {
    await requireAdmin();
    const pages = await readPages();
    const src = pages.find((p) => p.id === id);
    if (!src) return { ok: false, message: "That page no longer exists." };
    let slug = `${src.slug}-copy`;
    for (let i = 2; RESERVED_SLUGS.has(slug) || pages.some((p) => p.slug === slug); i++) slug = `${src.slug}-copy-${i}`;
    const copy: Page = { ...structuredClone(src), id: newId(), slug, title: `${src.title} (copy)`, status: "draft", updatedAt: new Date().toISOString() };
    copy.sections = copy.sections.map((s) => ({ ...s, id: newId() }));
    await writePages([copy, ...pages]);
    return { ok: true, id: copy.id };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Could not duplicate the page." };
  }
}

export async function deletePage(id: string): Promise<{ ok: boolean; message: string }> {
  try {
    await requireAdmin();
    const pages = await readPages();
    if (!pages.some((p) => p.id === id)) return { ok: false, message: "That page no longer exists." };
    await writePages(pages.filter((p) => p.id !== id));
    return { ok: true, message: "Page deleted." };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Delete failed." };
  }
}

export async function setPageStatus(id: string, status: "draft" | "published"): Promise<{ ok: boolean; message: string }> {
  try {
    await requireAdmin();
    const pages = await readPages();
    const p = pages.find((x) => x.id === id);
    if (!p) return { ok: false, message: "That page no longer exists." };
    p.status = status;
    p.updatedAt = new Date().toISOString();
    await writePages(pages);
    revalidatePath(`/${p.slug}`);
    return { ok: true, message: status === "published" ? "Page published." : "Page moved to drafts." };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Update failed." };
  }
}
