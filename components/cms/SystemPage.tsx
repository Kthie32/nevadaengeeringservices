import { draftMode } from "next/headers";
import type { ReactNode } from "react";
import { SectionView } from "@/components/pages/SectionView";
import { pages } from "@/content/pages";
import { isSystemType, livePage } from "@/lib/admin/pageSections";
import { getSystemPage, systemBlockKey, systemBlockType, withSystemPages } from "@/lib/cms/systemPages";

/**
 * Renders a built-in page (Home, About…) from its admin-managed layout: the hand-built blocks
 * (`system:*`) in the chosen order, hidden ones skipped, plus any sections the admin added.
 * In preview (Draft Mode, admins only) the unpublished draft layout is shown instead.
 */
export function SystemPage({ pageKey, blocks }: { pageKey: string; blocks: Record<string, ReactNode> }) {
  const all = withSystemPages(pages);
  const page = all.find((p) => p.kind === "system" && p.systemKey === pageKey);
  const preview = draftMode().isEnabled;
  const sections = (preview ? page?.sections : (page && livePage(page)?.sections) ?? page?.sections) ?? [];
  // Blocks added to the code later (not yet in the saved layout) are appended so nothing disappears.
  const present = new Set(sections.filter((s) => isSystemType(s.type)).map((s) => systemBlockKey(s.type)));
  const missing = (getSystemPage(pageKey)?.blocks ?? []).filter((b) => !present.has(b.key)).map((b) => ({ id: `sys-${b.key}`, type: systemBlockType(b.key), data: {} }));
  return (
    <>
      {[...sections, ...missing].map((s) => (
        <SectionView key={s.id} section={s} ctx={{ page, pages: all }} system={isSystemType(s.type) ? (blocks[systemBlockKey(s.type)] ?? null) : undefined} />
      ))}
    </>
  );
}
