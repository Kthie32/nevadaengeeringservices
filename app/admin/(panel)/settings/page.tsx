import { redirect } from "next/navigation";
import { requireView } from "@/lib/admin/guardPage";

export default async function SettingsIndex() {
  await requireView("settings.view");
  redirect("/admin/settings/general");
}
