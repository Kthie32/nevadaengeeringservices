import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/admin/auth";

/** Throws if the current request has no valid admin session. */
export async function requireAdmin(): Promise<void> {
  if (!(await verifySessionToken(cookies().get(SESSION_COOKIE)?.value))) {
    throw new Error("Your session has expired. Please log in again.");
  }
}
