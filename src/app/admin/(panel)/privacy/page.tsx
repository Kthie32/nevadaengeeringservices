import { PrivacyTools } from "@/components/admin/PrivacyTools";
import { can } from "@/server/auth/people";
import { requireView } from "@/server/auth/guard";

export default async function PrivacyPage() {
  await requireView("privacy.view");
  const [view, manage] = await Promise.all([can("privacy.view"), can("privacy.manage")]);
  if (!view) return <div className="mx-auto max-w-3xl"><h1 className="font-heading text-3xl font-bold text-white">Privacy &amp; data</h1><p className="mt-3 text-ad-muted">You don&apos;t have permission to view this section.</p></div>;
  return <PrivacyTools canManage={manage} />;
}
