import { RedirectsManager } from "@/components/admin/RedirectsManager";
import { readContent } from "@/lib/admin/store";
import { requireView } from "@/lib/admin/guardPage";

type Redirect = { id: string; from: string; to: string; type: "permanent" | "temporary"; active: boolean; hits: number };

export default async function RedirectsPage() {
  await requireView("redirects.view");
  const d = (await readContent("redirects").catch(() => ({ redirects: [] }))) as { redirects?: Redirect[] };
  return <RedirectsManager redirects={d.redirects ?? []} />;
}
