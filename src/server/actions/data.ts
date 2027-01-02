"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/server/auth/guard";
import { logActivity, requirePermission } from "@/server/auth/people";
import { nextQuoteRef, readContent, writeContent } from "@/server/content/store";

const fail = (e: unknown, msg: string) => ({ ok: false, message: e instanceof Error ? e.message : msg });

async function readList<T>(name: string, key: string): Promise<T[]> {
  const d = (await readContent(name).catch(() => ({}))) as Record<string, T[]>;
  return Array.isArray(d[key]) ? d[key] : [];
}

/* ───────────────────────── Redirects ───────────────────────── */

type Redirect = { id: string; from: string; to: string; type: "permanent" | "temporary"; active: boolean; hits: number };

function validRedirect(from: string, to: string): string | null {
  if (!/^\/[^\s]*$/.test(from)) return "“From” must be a path starting with “/”, e.g. /old-page.";
  if (!/^(\/[^\s]*|https?:\/\/[^\s]+)$/.test(to)) return "“To” must be a path starting with “/” or a full https:// address.";
  if (from.replace(/\/$/, "") === to.replace(/\/$/, "")) return "“From” and “To” can’t be the same.";
  return null;
}
async function saveRedirects(redirects: Redirect[], note: string) {
  await writeContent("redirects", { redirects });
  revalidatePath("/", "layout");
  return { ok: true, message: `${note} It applies right away for old or removed addresses.` };
}

export async function addRedirect(from: string, to: string, type: "permanent" | "temporary") {
  try {
    await requireAdmin();
    await requirePermission("redirects.manage");
    from = from.trim().replace(/\/+$/, "") || "/";
    to = to.trim();
    const err = validRedirect(from, to);
    if (err) return { ok: false, message: err };
    const redirects = await readList<Redirect>("redirects", "redirects");
    if (redirects.some((r) => r.from === from)) return { ok: false, message: `There is already a redirect from "${from}".` };
    redirects.unshift({ id: `rd_${Date.now().toString(36)}`, from, to, type, active: true, hits: 0 });
    await logActivity(`Added redirect ${from} → ${to}`, "created");
    return await saveRedirects(redirects, "Redirect added.");
  } catch (e) {
    return fail(e, "Could not add the redirect.");
  }
}
export async function updateRedirect(id: string, patch: Partial<Redirect>) {
  try {
    await requireAdmin();
    await requirePermission("redirects.manage");
    const redirects = await readList<Redirect>("redirects", "redirects");
    const r = redirects.find((x) => x.id === id);
    if (!r) return { ok: false, message: "That redirect no longer exists." };
    const from = (patch.from ?? r.from).trim().replace(/\/+$/, "") || "/";
    const to = (patch.to ?? r.to).trim();
    const err = validRedirect(from, to);
    if (err) return { ok: false, message: err };
    if (redirects.some((x) => x.id !== id && x.from === from)) return { ok: false, message: `Another redirect already uses "${from}".` };
    Object.assign(r, { from, to, type: patch.type ?? r.type, active: patch.active ?? r.active });
    return await saveRedirects(redirects, "Redirect updated.");
  } catch (e) {
    return fail(e, "Update failed.");
  }
}
export async function deleteRedirect(id: string) {
  try {
    await requireAdmin();
    await requirePermission("redirects.manage");
    const redirects = await readList<Redirect>("redirects", "redirects");
    if (!redirects.some((r) => r.id === id)) return { ok: false, message: "That redirect no longer exists." };
    return await saveRedirects(redirects.filter((r) => r.id !== id), "Redirect deleted.");
  } catch (e) {
    return fail(e, "Delete failed.");
  }
}

/* ───────────────────────── Forms ───────────────────────── */

type FormField = { id: string; type: string; label: string; name: string; required?: boolean; width?: string; placeholder?: string; help?: string; options?: string[] };
type FormDef = { id: string; key: string; name: string; usedFor: string; active: boolean; updatedAt: string; fields: FormField[] };

const slugKey = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
async function saveForms(forms: FormDef[]) {
  await writeContent("forms", { forms });
  revalidatePath("/", "layout");
}

export async function createForm(): Promise<{ ok: boolean; id?: string; message?: string }> {
  try {
    await requireAdmin();
    await requirePermission("forms.manage");
    const forms = await readList<FormDef>("forms", "forms");
    let key = "form";
    for (let i = 2; forms.some((f) => f.key === key); i++) key = `form-${i}`;
    const form: FormDef = {
      id: `fm_${Date.now().toString(36)}`,
      key,
      name: "Untitled form",
      usedFor: "General",
      active: true,
      updatedAt: new Date().toISOString(),
      fields: [
        { id: "x1", type: "shortText", label: "Full name", name: "name", required: true, width: "half" },
        { id: "x2", type: "email", label: "Email", name: "email", required: true, width: "half" },
        { id: "x3", type: "longText", label: "Message", name: "message", required: true, width: "full" },
      ],
    };
    await saveForms([...forms, form]);
    await logActivity("Created a form", "created");
    return { ok: true, id: form.id };
  } catch (e) {
    return fail(e, "Could not create the form.");
  }
}
export async function saveForm(id: string, json: string) {
  try {
    await requireAdmin();
    await requirePermission("forms.manage");
    const incoming = JSON.parse(json) as Partial<FormDef>;
    const forms = await readList<FormDef>("forms", "forms");
    const f = forms.find((x) => x.id === id);
    if (!f) return { ok: false, message: "That form no longer exists." };
    const name = (incoming.name ?? f.name).trim() || "Untitled form";
    const key = slugKey(incoming.key ?? f.key) || "form";
    if (forms.some((x) => x.id !== id && x.key === key)) return { ok: false, message: `Another form already uses the key "${key}". Keys must be unique.` };
    const fields = Array.isArray(incoming.fields) ? incoming.fields : f.fields;
    const names = fields.map((x) => x.name);
    if (new Set(names).size !== names.length) return { ok: false, message: "Two fields share the same field name. Each must be unique." };
    if (names.some((n) => !/^[a-z][a-z0-9_]*$/i.test(n))) return { ok: false, message: "Field names use letters, numbers and _ only (and must start with a letter)." };
    const inc = incoming as Partial<FormDef> & { submitLabel?: string; successMessage?: string; notifyEmail?: string; requireOneOf?: string[] };
    const notify = String(inc.notifyEmail ?? "").trim();
    if (notify && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(notify)) return { ok: false, message: "The notification email address is not valid." };
    Object.assign(f, {
      name,
      key,
      usedFor: incoming.usedFor ?? f.usedFor,
      active: incoming.active ?? f.active,
      fields,
      submitLabel: String(inc.submitLabel ?? "Send").replace(/[<>]/g, "").slice(0, 40) || "Send",
      successMessage: String(inc.successMessage ?? "").replace(/[<>]/g, "").slice(0, 400),
      notifyEmail: notify,
      requireOneOf: Array.isArray(inc.requireOneOf) ? inc.requireOneOf.filter((n) => names.includes(n)) : [],
      updatedAt: new Date().toISOString(),
    });
    await saveForms(forms);
    return { ok: true, message: "Form saved." };
  } catch (e) {
    return fail(e, "Saving failed.");
  }
}
export async function deleteForm(id: string) {
  try {
    await requireAdmin();
    await requirePermission("forms.manage");
    const forms = await readList<FormDef>("forms", "forms");
    const f = forms.find((x) => x.id === id);
    if (!f) return { ok: false, message: "That form no longer exists." };
    if (["contact", "quote"].includes(f.key)) return { ok: false, message: `The "${f.name}" form is used by the website and can't be deleted. Turn it off instead.` };
    await saveForms(forms.filter((x) => x.id !== id));
    return { ok: true, message: "Form deleted." };
  } catch (e) {
    return fail(e, "Delete failed.");
  }
}
export async function duplicateForm(id: string): Promise<{ ok: boolean; id?: string; message?: string }> {
  try {
    await requireAdmin();
    await requirePermission("forms.manage");
    const forms = await readList<FormDef>("forms", "forms");
    const src = forms.find((x) => x.id === id);
    if (!src) return { ok: false, message: "That form no longer exists." };
    let key = `${src.key}-copy`;
    for (let i = 2; forms.some((f) => f.key === key); i++) key = `${src.key}-copy-${i}`;
    const copy: FormDef = { ...structuredClone(src), id: `fm_${Date.now().toString(36)}`, key, name: `${src.name} (copy)`, updatedAt: new Date().toISOString() };
    await saveForms([...forms, copy]);
    return { ok: true, id: copy.id };
  } catch (e) {
    return fail(e, "Could not duplicate the form.");
  }
}

/* ───────────────────────── Messages ───────────────────────── */

type Message = { id: string; status: string };
export async function setMessageStatus(ids: string[], status: "new" | "read" | "archived" | "spam") {
  try {
    await requireAdmin();
    await requirePermission("messages.manage");
    const list = await readList<Message>("messages", "messages");
    let n = 0;
    for (const m of list) if (ids.includes(m.id)) { m.status = status; n++; }
    await writeContent("messages", { messages: list });
    return { ok: true, message: `${n} message${n === 1 ? "" : "s"} updated.` };
  } catch (e) {
    return fail(e, "Update failed.");
  }
}
export async function deleteMessages(ids: string[]) {
  try {
    await requireAdmin();
    await requirePermission("messages.manage");
    const list = await readList<Message>("messages", "messages");
    await writeContent("messages", { messages: list.filter((m) => !ids.includes(m.id)) });
    return { ok: true, message: "Deleted." };
  } catch (e) {
    return fail(e, "Delete failed.");
  }
}

/* ───────────────────────── Quote requests ───────────────────────── */

type Quote = { id: string; ref: string; name: string; org?: string; location?: string; message: string; status: string; items?: number; createdAt: string; updatedAt: string };
export async function setQuoteStatus(id: string, status: string) {
  try {
    await requireAdmin();
    await requirePermission("quoteRequests.manage");
    const list = await readList<Quote>("quotes", "quotes");
    const q = list.find((x) => x.id === id);
    if (!q) return { ok: false, message: "That request no longer exists." };
    q.status = status;
    q.updatedAt = new Date().toISOString();
    await writeContent("quotes", { quotes: list });
    return { ok: true, message: "Moved." };
  } catch (e) {
    return fail(e, "Update failed.");
  }
}
export async function addQuote(data: { name: string; org?: string; location?: string; message: string }) {
  try {
    await requireAdmin();
    await requirePermission("quoteRequests.manage");
    if (!data.name?.trim()) return { ok: false, message: "A name is required." };
    const ref = await nextQuoteRef(); // never reuses a number, even after deletions
    const list = await readList<Quote>("quotes", "quotes");
    list.unshift({
      id: `qt_${Date.now().toString(36)}`,
      ref,
      name: data.name.trim(),
      org: data.org?.trim(),
      location: data.location?.trim(),
      message: data.message?.trim() ?? "",
      status: "new",
      items: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await writeContent("quotes", { quotes: list });
    return { ok: true, message: "Quote request added." };
  } catch (e) {
    return fail(e, "Could not add the request.");
  }
}
export async function deleteQuote(id: string) {
  try {
    await requireAdmin();
    await requirePermission("quoteRequests.manage");
    const list = await readList<Quote>("quotes", "quotes");
    await writeContent("quotes", { quotes: list.filter((q) => q.id !== id) });
    return { ok: true, message: "Deleted." };
  } catch (e) {
    return fail(e, "Delete failed.");
  }
}
