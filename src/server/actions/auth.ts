"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { logActivity, readUsers, writeUsers } from "@/server/auth/people";
import { SESSION_COOKIE, SESSION_HOURS, adminConfigured, checkOwner, createSessionToken, ownerEmail, verifyPassword } from "@/server/auth/session";

/** Admin sign-in: the built-in Owner (ADMIN_EMAIL + ADMIN_PASSWORD), or a person added in Teams → Users. */
export async function login(_: { error?: string } | undefined, form: FormData): Promise<{ error?: string }> {
  if (!adminConfigured()) return { error: "The admin password is not set. Add ADMIN_PASSWORD (8+ characters) to the server's environment variables." };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");

  let authedEmail: string | null = null;
  let who = "System Administrator";
  if (await checkOwner(email, password)) {
    authedEmail = email || ownerEmail() || "owner";
  } else {
    // Try an individual account (Users).
    const users = await readUsers();
    const u = users.find((x) => x.email.toLowerCase() === email);
    if (u && u.status !== "suspended" && (await verifyPassword(password, u.passwordHash))) {
      authedEmail = u.email.toLowerCase();
      who = u.name;
      u.status = "active";
      u.lastActive = new Date().toISOString();
      try {
        await writeUsers(users);
      } catch {
        /* read-only host */
      }
    }
  }
  if (!authedEmail) {
    await new Promise((r) => setTimeout(r, 900)); // slow down guessing
    return { error: "Wrong email or password. Please try again." };
  }
  cookies().set(SESSION_COOKIE, await createSessionToken(authedEmail), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
  await logActivity(`${who} signed in`, "signed in", who);
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  cookies().delete(SESSION_COOKIE);
  redirect("/admin/login");
}
