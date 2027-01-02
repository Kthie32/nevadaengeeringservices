import { listSavedTemplates } from "@/server/actions/cms";
import { TemplateLibrary } from "@/components/admin/TemplateLibrary";
import type { Page } from "@/lib/cms/pageSections";
import { readContent } from "@/server/content/store";
import { withSystemPages } from "@/lib/cms/systemPages";
import { requireView } from "@/server/auth/guard";

export default async function TemplatesPage() {
  await requireView("pages.view");
    const [d, saved] = await Promise.all([readContent("pages").catch(() => ({ pages: [] })), listSavedTemplates().catch(() => [])]);
  return <TemplateLibrary pages={withSystemPages((d as { pages?: Page[] }).pages ?? [])} saved={saved} />;
}
