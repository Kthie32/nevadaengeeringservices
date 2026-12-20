import { listSavedTemplates } from "@/app/admin/cms-actions";
import { PagesList } from "@/components/admin/PagesList";
import type { Page } from "@/lib/admin/pageSections";
import { readContent } from "@/lib/admin/store";
import { withSystemPages } from "@/lib/cms/systemPages";
import { requireView } from "@/lib/admin/guardPage";

export default async function PagesPage() {
  await requireView("pages.view");
    const [d, saved] = await Promise.all([readContent("pages").catch(() => ({ pages: [] })), listSavedTemplates().catch(() => [])]);
  return <PagesList pages={withSystemPages((d as { pages?: Page[] }).pages ?? [])} saved={saved} />;
}
