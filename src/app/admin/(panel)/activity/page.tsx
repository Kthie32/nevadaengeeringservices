import { ActivityTable } from "@/components/admin/ActivityTable";
import { can } from "@/server/auth/people";
import { readContent } from "@/server/content/store";
import { requireView } from "@/server/auth/guard";

type Entry = { id: string; what: string; who: string; type: string; at: string };

export default async function ActivityPage() {
  await requireView("activity.view");
  if (!(await can("activity.view"))) {
    return <div className="mx-auto max-w-3xl"><h1 className="font-heading text-3xl font-bold text-white">Activity log</h1><p className="mt-3 text-ad-muted">You don&apos;t have permission to view the activity log.</p></div>;
  }
  const d = (await readContent("activity").catch(() => ({ activity: [] }))) as { activity?: Entry[] };
  const entries = (d.activity ?? []).slice().sort((a, b) => b.at.localeCompare(a.at));
  return <ActivityTable entries={entries} />;
}
