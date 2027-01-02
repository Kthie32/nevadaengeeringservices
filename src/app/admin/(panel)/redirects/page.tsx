import { RedirectsManager } from "@/components/admin/RedirectsManager";
import { readContent } from "@/server/content/store";
import { requireView } from "@/server/auth/guard";

type Redirect = { id: string; from: string; to: string; type: "permanent" | "temporary"; active: boolean; hits: number };

export default async function RedirectsPage() {
  await requireView("redirects.view");
  const d = (await readContent("redirects").catch(() => ({ redirects: [] }))) as { redirects?: Redirect[] };
  return <RedirectsManager redirects={d.redirects ?? []} />;
}
