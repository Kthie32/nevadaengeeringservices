import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { can } from "@/server/auth/people";
import { SESSION_COOKIE, verifySessionToken } from "@/server/auth/session";

/** Throws if the current request has no valid admin session. Call first in every admin server action. */
export async function requireAdmin(): Promise<void> {
  if (!(await verifySessionToken(cookies().get(SESSION_COOKIE)?.value))) {
    throw new Error("Your session has expired. Please log in again.");
  }
}

/**
 * Call at the top of an admin page (before loading any data). Without the permission the visitor
 * is sent to the dashboard with a "no access" notice — so private data (messages, quotes, users…)
 * is never rendered for a role that may not see it. Hidden sidebar links are only a convenience.
 */
export async function requireView(perm: string): Promise<void> {
  if (!(await can(perm))) redirect(`/admin?noaccess=${encodeURIComponent(perm.split(".")[0])}`);
}
