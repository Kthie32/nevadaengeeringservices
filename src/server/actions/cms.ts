"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/auth/guard";
import { firebaseEnabled } from "@/server/firebase/app";
import { getVersion, listVersions } from "@/server/content/datasets";
import { getCollection } from "@/lib/admin/collections";
import { getCurrentUser, logActivity, requirePermission } from "@/server/auth/people";
import { getSectionType, isSystemType, newId, RESERVED_SLUGS, slugify, type Page, type PageStatus, type Section } from "@/lib/cms/pageSections";
import { readContent, writeContent } from "@/server/content/store";
import { sanitizeDesign } from "@/lib/cms/design";
import { sanitizeMenus, toNavigation, type Navigation } from "@/lib/cms/menus";
import { defaultSystemPage, getSystemPage, pagePath, systemBlockKey, withSystemPages } from "@/lib/cms/systemPages";
import { cloneSections, FORM_TEMPLATES, PAGE_TEMPLATES } from "@/lib/cms/templates";
import type { FormConfig } from "@/content/forms";

type Result<T = object> = ({ ok: true; message: string } & T) | { ok: false; message: string };
const fail = (e: unknown): { ok: false; message: string } => ({ ok: false, message: e instanceof Error ? e.message : "Something went wrong." });
const me = async () => (await getCurrentUser())?.name ?? "Admin";

/* ───────────── Pages: storage helpers ───────────── */

async function readPages(): Promise<Page[]> {
  const d = (await readContent("pages").catch(() => ({ pages: [] }))) as { pages?: Page[] };
  return Array.isArray(d.pages) ? d.pages : [];
}
async function writePages(pages: Page[], note: string) {
  await writeContent("pages", { pages }, { note });
  revalidatePath("/", "layout");
}
/** Stored page by id; system pages are created from their default layout on first edit. */
function findPage(pages: Page[], id: string): { page: Page; index: number } | null {
  const i = pages.findIndex((p) => p.id === id);
  if (i >= 0) return { page: pages[i], index: i };
  if (id.startsWith("sys-") && getSystemPage(id.slice(4))) {
    pages.push(defaultSystemPage(id.slice(4)));
    return { page: pages[pages.length - 1], index: pages.length - 1 };
  }
  return null;
}

/** Validates sections from the editor: known types, safe design, bounded sizes. */
function sanitizeSections(input: unknown, page: Page): Section[] {
  if (!Array.isArray(input)) throw new Error("Invalid sections.");
  if (input.length > 60) throw new Error("A page can have at most 60 sections.");
  const allowedSystem = new Set((getSystemPage(page.systemKey ?? "")?.blocks ?? []).map((b) => b.key));
  const clip = (v: unknown, depth = 0): unknown => {
    if (depth > 6) return null;
    if (typeof v === "string") return v.slice(0, 20000);
    if (typeof v === "number" || typeof v === "boolean" || v === null) return v;
    if (Array.isArray(v)) return v.slice(0, 200).map((x) => clip(x, depth + 1));
    if (typeof v === "object") return Object.fromEntries(Object.entries(v as object).slice(0, 60).map(([k, x]) => [k.slice(0, 60), clip(x, depth + 1)]));
    return null;
  };
  return input.map((raw) => {
    const s = raw as Section;
    const type = String(s?.type ?? "");
    if (isSystemType(type)) {
      if (!allowedSystem.has(systemBlockKey(type))) throw new Error(`Unknown built-in block "${type}".`);
    } else if (!getSectionType(type)) throw new Error(`Unknown section type "${type}".`);
    return {
      id: String(s.id || newId()).replace(/[^\w-]/g, "").slice(0, 40) || newId(),
      type,
      data: isSystemType(type) ? {} : ((clip(s.data) ?? {}) as Section["data"]),
      ...(sanitizeDesign(s.design) ? { design: sanitizeDesign(s.design) } : {}),
      ...(s.hidden ? { hidden: true } : {}),
      ...(s.label ? { label: String(s.label).slice(0, 60) } : {}),
    };
  });
}

function validateAddress(pages: Page[], page: Page, slugIn: string, parentId: string | null): { slug: string; parentId: string | null } {
  if (page.kind === "system") return { slug: page.slug, parentId: null };
  const slug = slugify(slugIn) || slugify(page.title) || "page";
  if (parentId) {
    if (parentId === page.id) throw new Error("A page can't be its own parent.");
    if (!parentId.startsWith("sys:") && !pages.some((p) => p.id === parentId)) throw new Error("The chosen parent page no longer exists.");
    // no cycles
    let cur: string | null | undefined = parentId;
    const seen = new Set<string>();
    while (cur && !cur.startsWith("sys:") && !seen.has(cur)) {
      if (cur === page.id) throw new Error("That parent is inside this page — choose another parent.");
      seen.add(cur);
      cur = pages.find((p) => p.id === cur)?.parentId;
    }
  } else if (RESERVED_SLUGS.has(slug)) throw new Error(`"/${slug}" is used by a built-in page. Choose another web address.`);
  const all = withSystemPages(pages);
  const path = pagePath({ ...page, slug, parentId }, all);
  const clash = all.find((p) => p.id !== page.id && p.kind !== "system" && p.status !== "archived" && pagePath(p, all) === path);
  if (clash) throw new Error(`Another page already uses "${path}". Choose a unique web address.`);
  return { slug, parentId };
}

/* ───────────── Pages: create / save / publish ───────────── */

export async function createPageFromTemplate(templateId: string, opts: { title?: string; parentId?: string | null } = {}): Promise<Result<{ id: string }>> {
  try {
    await requireAdmin();
    await requirePermission("pages.manage");
    const pages = await readPages();
    let sections: Section[];
    let name = "New page";
    let slugBase = "new-page";
    let parent: string | null = opts.parentId ?? null;
    if (templateId.startsWith("custom:")) {
      const t = (await readTemplates()).find((x) => x.id === templateId.slice(7) && x.kind === "page");
      if (!t || !t.sections) return { ok: false, message: "That template no longer exists." };
      sections = cloneSections(t.sections);
      name = t.name;
      slugBase = slugify(t.name);
    } else {
      const t = PAGE_TEMPLATES.find((x) => x.id === templateId) ?? PAGE_TEMPLATES[0];
      sections = t.sections();
      name = t.id === "blank" ? "Untitled page" : t.name;
      slugBase = t.suggestedSlug;
      if (parent === null && opts.parentId === undefined && t.suggestedParent) parent = t.suggestedParent;
      await ensureForms(sections);
    }
    const title = (opts.title ?? "").trim() || name;
    let slug = slugify(opts.title || "") || slugBase;
    const all = () => withSystemPages(pages);
    for (let i = 2; (parent === null && RESERVED_SLUGS.has(slug)) || all().some((p) => p.kind !== "system" && pagePath(p, all()) === pagePath({ id: "x", slug, parentId: parent } as Page, all())); i++) slug = `${slugBase}-${i}`;
    const head = sections.find((s) => s.type === "pageHeader" || s.type === "hero");
    if (head && opts.title) head.data.heading = title;
    const page: Page = { id: newId(), kind: "custom", template: templateId, slug, title, parentId: parent, status: "draft", updatedAt: new Date().toISOString(), seo: { title: "", description: "" }, sections, hasDraftChanges: true };
    await writePages([page, ...pages], `Created page “${title}” from template`);
    await logActivity(`Created page “${title}” from a template`, "created");
    return { ok: true, id: page.id, message: "Page created as a draft." };
  } catch (e) {
    return fail(e);
  }
}

/** Forms referenced by template sections (newsletter, enquiry…) are created from form templates if missing. */
async function ensureForms(sections: Section[]) {
  const keys = sections.filter((s) => s.type === "form").map((s) => String(s.data.formKey ?? ""));
  if (!keys.length) return;
  const d = (await readContent("forms")) as { forms: FormConfig[] };
  let changed = false;
  for (const key of keys) {
    if (!key || d.forms.some((f) => f.key === key)) continue;
    const t = FORM_TEMPLATES.find((x) => x.form().key === key) ?? FORM_TEMPLATES.find((x) => x.id === key);
    if (!t) continue;
    d.forms.push({ ...t.form(), key, id: `f_${newId()}`, updatedAt: new Date().toISOString() });
    changed = true;
  }
  if (changed) await writeContent("forms", d, { note: "Created forms used by a page template" });
}

export type PageDraft = { title: string; slug: string; parentId: string | null; seo: { title: string; description: string }; featuredImage?: { src: string; alt: string }; noindex?: boolean; sections: Section[] };

/** Save the DRAFT (visitors keep seeing the live version). With publish=true the draft goes live. */
export async function savePageDraft(id: string, json: string, publish = false): Promise<Result<{ path: string; status: PageStatus }>> {
  try {
    await requireAdmin();
    await requirePermission("pages.manage");
    if (json.length > 3_000_000) return { ok: false, message: "That page is too large to save." };
    const inc = JSON.parse(json) as PageDraft;
    const pages = await readPages();
    const hit = findPage(pages, id);
    if (!hit) return { ok: false, message: "That page no longer exists." };
    const page = hit.page;
    const title = String(inc.title ?? "").replace(/[<>]/g, "").trim().slice(0, 120) || "Untitled page";
    const addr = validateAddress(pages, page, inc.slug ?? page.slug, inc.parentId ?? null);
    const img = inc.featuredImage?.src && /^(\/images\/|https:\/\/)/.test(inc.featuredImage.src) ? { src: inc.featuredImage.src.slice(0, 500), alt: String(inc.featuredImage.alt ?? "").slice(0, 200) } : undefined;
    const next: Page = {
      ...page,
      title: page.kind === "system" ? page.title : title,
      slug: addr.slug,
      parentId: addr.parentId,
      seo: { title: String(inc.seo?.title ?? "").slice(0, 120), description: String(inc.seo?.description ?? "").slice(0, 320) },
      featuredImage: img,
      noindex: !!inc.noindex,
      sections: sanitizeSections(inc.sections, page),
      updatedAt: new Date().toISOString(),
    };
    if (publish) {
      next.live = { title: next.title, seo: next.seo, featuredImage: next.featuredImage, noindex: next.noindex, sections: next.sections, publishedAt: next.updatedAt, publishedBy: await me() };
      next.status = "published";
      next.hasDraftChanges = false;
    } else {
      next.hasDraftChanges = true;
      if (next.status === "published" && !next.live) next.live = { title: page.title, seo: page.seo, featuredImage: page.featuredImage, noindex: page.noindex, sections: page.sections, publishedAt: page.updatedAt };
    }
    pages[hit.index] = next;
    await writePages(pages, publish ? `Published page “${next.title}”` : `Saved draft of “${next.title}”`);
    await logActivity(publish ? `Published page “${next.title}”` : `Saved a draft of “${next.title}”`, publish ? "published" : "updated");
    const path = pagePath(next, withSystemPages(pages));
    return { ok: true, path, status: next.status, message: publish ? `Published — live at ${path}.` : "Draft saved. Visitors still see the published version." };
  } catch (e) {
    return fail(e);
  }
}

export async function setPageState(id: string, status: PageStatus): Promise<Result> {
  try {
    await requireAdmin();
    await requirePermission("pages.manage");
    const pages = await readPages();
    const hit = findPage(pages, id);
    if (!hit) return { ok: false, message: "That page no longer exists." };
    const p = hit.page;
    if (p.kind === "system" && status !== "published") return { ok: false, message: "Built-in pages can't be unpublished. Hide their sections instead, or remove them from the menus." };
    if (status === "published") {
      p.live = { title: p.title, seo: p.seo, featuredImage: p.featuredImage, noindex: p.noindex, sections: p.sections, publishedAt: new Date().toISOString(), publishedBy: await me() };
      p.hasDraftChanges = false;
    }
    p.status = status;
    p.updatedAt = new Date().toISOString();
    await writePages(pages, `Page “${p.title}” → ${status}`);
    await logActivity(`${status === "published" ? "Published" : status === "archived" ? "Archived" : status === "unpublished" ? "Unpublished" : "Moved to drafts"} page “${p.title}”`, status === "published" ? "published" : "updated");
    const word = { published: "Page published.", unpublished: "Page unpublished — visitors can no longer see it.", archived: "Page archived.", draft: "Page moved to drafts." }[status];
    return { ok: true, message: word };
  } catch (e) {
    return fail(e);
  }
}

export async function duplicatePageCms(id: string): Promise<Result<{ id: string }>> {
  try {
    await requireAdmin();
    await requirePermission("pages.manage");
    const pages = await readPages();
    const src = findPage(pages, id)?.page;
    if (!src) return { ok: false, message: "That page no longer exists." };
    const all = withSystemPages(pages);
    const base = src.kind === "system" ? slugify(src.title) : src.slug;
    let slug = `${base}-copy`;
    const parentId = src.kind === "system" ? null : (src.parentId ?? null);
    for (let i = 2; RESERVED_SLUGS.has(slug) || all.some((p) => p.kind !== "system" && pagePath(p, all) === pagePath({ id: "x", slug, parentId } as Page, all)); i++) slug = `${base}-copy-${i}`;
    // system blocks can't move to a custom page — keep only regular sections
    const sections = cloneSections(src.sections.filter((s) => !isSystemType(s.type)));
    const copy: Page = { id: newId(), kind: "custom", slug, title: `${src.title} (copy)`, parentId, status: "draft", updatedAt: new Date().toISOString(), seo: { ...src.seo }, featuredImage: src.featuredImage, sections, hasDraftChanges: true, template: src.template };
    await writePages([copy, ...pages], `Duplicated “${src.title}”`);
    await logActivity(`Duplicated page “${src.title}”`, "created");
    return { ok: true, id: copy.id, message: "Copy created as a draft." };
  } catch (e) {
    return fail(e);
  }
}

export async function deletePageCms(id: string): Promise<Result> {
  try {
    await requireAdmin();
    await requirePermission("pages.manage");
    if (id.startsWith("sys-")) return { ok: false, message: "Built-in pages can't be deleted." };
    const pages = await readPages();
    const p = pages.find((x) => x.id === id);
    if (!p) return { ok: false, message: "That page no longer exists." };
    if (p.kind === "system") return { ok: false, message: "Built-in pages can't be deleted." };
    if (p.status === "published") return { ok: false, message: "Unpublish or archive the page before deleting it." };
    if (pages.some((c) => c.parentId === id)) return { ok: false, message: "This page has child pages. Move or delete them first." };
    await writePages(pages.filter((x) => x.id !== id), `Deleted page “${p.title}”`);
    await logActivity(`Deleted page “${p.title}”`, "deleted");
    return { ok: true, message: "Page deleted. (It can still be restored from version history.)" };
  } catch (e) {
    return fail(e);
  }
}

/** Move a page in the hierarchy (parent only — menus are separate). */
export async function setPageParent(id: string, parentId: string | null): Promise<Result> {
  try {
    await requireAdmin();
    await requirePermission("pages.manage");
    const pages = await readPages();
    const hit = findPage(pages, id);
    if (!hit || hit.page.kind === "system") return { ok: false, message: "Only custom pages can be moved." };
    const addr = validateAddress(pages, hit.page, hit.page.slug, parentId);
    hit.page.parentId = addr.parentId;
    await writePages(pages, `Moved “${hit.page.title}”`);
    await logActivity(`Moved page “${hit.page.title}”`, "updated");
    return { ok: true, message: `Moved — new address ${pagePath(hit.page, withSystemPages(pages))}` };
  } catch (e) {
    return fail(e);
  }
}

/* ───────────── Version history ───────────── */

export type PageVersion = { id: string; savedAt: string; savedBy: string; note: string; title: string; status: string; sections: number };

export async function pageHistory(id: string): Promise<{ ok: boolean; versions: PageVersion[]; message?: string }> {
  try {
    await requireAdmin();
    await requirePermission("pages.view");
    if (!firebaseEnabled()) return { ok: false, versions: [], message: "Version history needs Firebase." };
    const vs = await listVersions("pages");
    const out: PageVersion[] = [];
    for (const v of vs.slice(0, 30)) {
      const d = (await getVersion("pages", v.id)) as { pages?: Page[] } | null;
      const p = d?.pages?.find((x) => x.id === id);
      if (p) out.push({ id: v.id, savedAt: v.savedAt, savedBy: v.savedBy, note: v.note, title: p.title, status: p.status, sections: p.sections.length });
    }
    return { ok: true, versions: out };
  } catch (e) {
    return { ok: false, versions: [], message: fail(e).message };
  }
}

/** Restore a page from history INTO THE DRAFT (review, then publish). */
export async function restorePageVersion(id: string, versionId: string, which: "draft" | "live" = "live"): Promise<Result> {
  try {
    await requireAdmin();
    await requirePermission("pages.manage");
    const d = (await getVersion("pages", versionId)) as { pages?: Page[] } | null;
    const old = d?.pages?.find((x) => x.id === id);
    if (!old) return { ok: false, message: "That version doesn't contain this page." };
    const pages = await readPages();
    const hit = findPage(pages, id);
    const src = which === "live" && old.live ? old.live : old;
    const restored: Page = hit
      ? { ...hit.page, title: src.title, seo: src.seo, featuredImage: src.featuredImage, noindex: src.noindex, sections: src.sections, hasDraftChanges: true, updatedAt: new Date().toISOString() }
      : { ...old, status: "draft", hasDraftChanges: true, updatedAt: new Date().toISOString() };
    if (hit) pages[hit.index] = restored;
    else pages.unshift(restored);
    await writePages(pages, `Restored “${restored.title}” from history`);
    await logActivity(`Restored a previous version of “${restored.title}”`, "updated");
    return { ok: true, message: "Restored into the draft. Review it, then Publish to make it live." };
  } catch (e) {
    return fail(e);
  }
}

/** Datasets (Services, Products…): list and restore earlier versions. Restoring publishes it. */
const datasetPerm = (name: string) => ({ site: "settings", contact: "settings", social: "settings", settings: "settings", navigation: "menus", faq: "faq", gallery: "gallery", announcements: "announcements" })[name] ?? name;

export async function datasetHistory(name: string): Promise<{ ok: boolean; versions: { id: string; savedAt: string; savedBy: string; note: string; size: number }[]; message?: string }> {
  try {
    await requireAdmin();
    if (!getCollection(name) && !["pages", "forms", "redirects"].includes(name)) return { ok: false, versions: [], message: "Unknown section." };
    await requirePermission(`${datasetPerm(name)}.view`);
    if (!firebaseEnabled()) return { ok: false, versions: [], message: "Version history needs Firebase." };
    return { ok: true, versions: await listVersions(name) };
  } catch (e) {
    return { ok: false, versions: [], message: fail(e).message };
  }
}

export async function restoreDataset(name: string, versionId: string): Promise<Result> {
  try {
    await requireAdmin();
    if (!getCollection(name)) return { ok: false, message: "Unknown section." };
    await requirePermission(`${datasetPerm(name)}.manage`);
    const data = await getVersion(name, versionId);
    if (!data) return { ok: false, message: "That version no longer exists." };
    await writeContent(name, data, { note: `Restored version ${Number(versionId)}` });
    revalidatePath("/", "layout");
    await logActivity(`Restored an earlier version of ${getCollection(name)?.label ?? name}`, "updated");
    return { ok: true, message: "Restored and published." };
  } catch (e) {
    return fail(e);
  }
}

/* ───────────── Custom templates ───────────── */

export type SavedTemplate = { id: string; kind: "page" | "section"; name: string; description: string; createdAt: string; createdBy: string; sections?: Section[]; section?: Section };

async function readTemplates(): Promise<SavedTemplate[]> {
  const d = (await readContent("templates").catch(() => ({ templates: [] }))) as { templates?: SavedTemplate[] };
  return Array.isArray(d.templates) ? d.templates : [];
}

export async function listSavedTemplates(): Promise<SavedTemplate[]> {
  await requireAdmin();
  return readTemplates();
}

export async function saveAsTemplate(kind: "page" | "section", name: string, json: string, description = ""): Promise<Result> {
  try {
    await requireAdmin();
    await requirePermission("pages.manage");
    const n = name.replace(/[<>]/g, "").trim().slice(0, 80);
    if (n.length < 2) return { ok: false, message: "Give the template a name." };
    const fake: Page = { id: "t", slug: "t", title: "t", status: "draft", updatedAt: "", seo: { title: "", description: "" }, sections: [] };
    const parsed = JSON.parse(json) as Section[] | Section;
    const list = sanitizeSections(Array.isArray(parsed) ? parsed : [parsed], fake).filter((s) => !isSystemType(s.type));
    if (!list.length) return { ok: false, message: "There is nothing to save (built-in blocks can't be saved as templates)." };
    const templates = await readTemplates();
    templates.unshift({ id: newId(), kind, name: n, description: description.slice(0, 200), createdAt: new Date().toISOString(), createdBy: await me(), ...(kind === "page" ? { sections: list } : { section: list[0] }) });
    await writeContent("templates", { templates }, { note: `Saved template “${n}”` });
    await logActivity(`Saved ${kind} template “${n}”`, "created");
    return { ok: true, message: `Saved to the Template Library as “${n}”.` };
  } catch (e) {
    return fail(e);
  }
}

export async function deleteSavedTemplate(id: string): Promise<Result> {
  try {
    await requireAdmin();
    await requirePermission("pages.manage");
    const templates = await readTemplates();
    const t = templates.find((x) => x.id === id);
    if (!t) return { ok: false, message: "That template no longer exists." };
    await writeContent("templates", { templates: templates.filter((x) => x.id !== id) }, { note: `Deleted template “${t.name}”` });
    await logActivity(`Deleted template “${t.name}”`, "deleted");
    return { ok: true, message: "Template deleted." };
  } catch (e) {
    return fail(e);
  }
}

/* ───────────── Menus ───────────── */

export async function saveMenus(json: string): Promise<Result> {
  try {
    await requireAdmin();
    await requirePermission("menus.manage");
    const { menus, error } = sanitizeMenus(JSON.parse(json));
    if (error || !menus) return { ok: false, message: error ?? "Invalid menus." };
    const prev = (await readContent("navigation")) as Navigation;
    await writeContent("navigation", toNavigation(prev, menus), { note: "Menus & navigation" });
    revalidatePath("/", "layout");
    await logActivity("Updated menus & navigation", "updated");
    return { ok: true, message: "Menus saved and published." };
  } catch (e) {
    return fail(e);
  }
}

/* ───────────── Forms from templates ───────────── */

export async function createFormFromTemplate(templateId: string): Promise<Result<{ id: string }>> {
  try {
    await requireAdmin();
    await requirePermission("forms.manage");
    const t = FORM_TEMPLATES.find((x) => x.id === templateId);
    if (!t) return { ok: false, message: "Unknown form template." };
    const d = (await readContent("forms")) as { forms: FormConfig[] };
    const base = t.form();
    let key = base.key;
    for (let i = 2; d.forms.some((f) => f.key === key); i++) key = `${base.key}-${i}`;
    const form: FormConfig = { ...base, key, id: `f_${newId()}`, updatedAt: new Date().toISOString() };
    d.forms.unshift(form);
    await writeContent("forms", d, { note: `Created form “${form.name}” from template` });
    await logActivity(`Created form “${form.name}” from a template`, "created");
    return { ok: true, id: form.id, message: "Form created." };
  } catch (e) {
    return fail(e);
  }
}
