"use server";

import { revalidatePath } from "next/cache";
import { getCollection } from "@/lib/admin/collections";
import { requireAdmin } from "@/server/auth/guard";
import { logActivity, requirePermission } from "@/server/auth/people";
import { readContent, storageMode, writeContent } from "@/server/content/store";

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

/** Saves one whole content section (Admin → Content / Settings screens). */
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
