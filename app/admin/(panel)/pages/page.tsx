import { PagesList } from "@/components/admin/PagesList";
import type { Page } from "@/lib/admin/pageSections";
import { readContent } from "@/lib/admin/store";

export default async function PagesPage() {
  const d = (await readContent("pages").catch(() => ({ pages: [] }))) as { pages?: Page[] };
  return <PagesList pages={d.pages ?? []} />;
}
