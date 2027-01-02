import { redirect } from "next/navigation";
import { requireView } from "@/server/auth/guard";

export default async function SettingsIndex() {
  await requireView("settings.view");
  redirect("/admin/settings/general");
}
