import { redirect } from "next/navigation";

/** Old per-menu screens now live in the single Menus & navigation editor. */
export default function OldMenuRoute() {
  redirect("/admin/menus");
}
