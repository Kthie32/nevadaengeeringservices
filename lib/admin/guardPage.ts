import "server-only";
import { redirect } from "next/navigation";
import { can } from "./people";

/**
 * Call at the top of an admin page (before loading any data). Without the permission the visitor
 * is sent to the dashboard with a "no access" notice — so private data (messages, quotes, users…)
 * is never rendered for a role that may not see it. Hidden sidebar links are only a convenience.
 */
export async function requireView(perm: string): Promise<void> {
  if (!(await can(perm))) redirect(`/admin?noaccess=${encodeURIComponent(perm.split(".")[0])}`);
}
