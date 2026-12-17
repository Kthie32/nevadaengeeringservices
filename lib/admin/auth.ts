/**
 * Admin authentication.
 *  - The built-in "Owner" logs in with ADMIN_EMAIL + ADMIN_PASSWORD (env). Always works — no lockout.
 *  - Additional people (Website → Teams → Users) log in with their own email + password (users.json).
 *  - The session cookie is a signed token carrying the signed-in email, so actions can attribute
 *    activity and enforce roles. Uses Web Crypto only, so verifying runs in edge middleware too.
 */

export const SESSION_COOKIE = "nevada_admin";
export const SESSION_HOURS = 12;

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= 8);
}
export function ownerEmail(): string {
  return (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
}
export function adminEmailRequired(): boolean {
  return Boolean(process.env.ADMIN_EMAIL);
}

function secret(): string {
  return process.env.ADMIN_SECRET || `${process.env.ADMIN_PASSWORD ?? ""}::nevada-admin-session`;
}

const enc = new TextEncoder();
// Edge-safe base64url (emails are ASCII). btoa/atob exist in both node and edge runtimes.
const b64url = (s: string) => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64url = (s: string) => atob(s.replace(/-/g, "+").replace(/_/g, "/"));

async function hmac(message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** True if the email + password match the built-in Owner (env). */
export async function checkOwner(email: string, password: string): Promise<boolean> {
  if (!adminConfigured()) return false;
  const [ea, eb, pa, pb] = await Promise.all([
    hmac(`em:${email.trim().toLowerCase()}`),
    hmac(`em:${ownerEmail()}`),
    hmac(`pw:${password}`),
    hmac(`pw:${process.env.ADMIN_PASSWORD}`),
  ]);
  const emailOk = !ownerEmail() || safeEqual(ea, eb);
  return emailOk && safeEqual(pa, pb);
}

/* ── Per-user password hashing (PBKDF2-SHA256) ── */
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
async function pbkdf2(password: string, saltHex: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const salt = Uint8Array.from(saltHex.match(/.{2}/g)!.map((h) => parseInt(h, 16)));
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" }, key, 256);
  return hex(bits);
}
export async function hashPassword(password: string): Promise<string> {
  const saltHex = hex(crypto.getRandomValues(new Uint8Array(16)).buffer);
  return `pbkdf2$${saltHex}$${await pbkdf2(password, saltHex)}`;
}
export async function verifyPassword(password: string, stored: string | undefined): Promise<boolean> {
  if (!stored) return false;
  const [, saltHex, hash] = stored.split("$");
  if (!saltHex || !hash) return false;
  return safeEqual(await pbkdf2(password, saltHex), hash);
}

/* ── Session token: exp.emailB64.sig ── */
export async function createSessionToken(email: string): Promise<string> {
  const exp = Date.now() + SESSION_HOURS * 3600 * 1000;
  const sub = b64url(email.toLowerCase());
  return `${exp}.${sub}.${await hmac(`session:${exp}:${sub}`)}`;
}

/** Boolean validity check (used in middleware). */
export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  return (await readSession(token)) !== null;
}

/** Returns the signed-in email, or null if the token is missing/invalid/expired. */
export async function readSession(token: string | undefined): Promise<{ email: string } | null> {
  if (!token || !adminConfigured()) return null;
  const [expStr, sub, sig] = token.split(".");
  const exp = Number(expStr);
  if (!exp || !sub || !sig || exp < Date.now()) return null;
  if (!safeEqual(sig, await hmac(`session:${exp}:${sub}`))) return null;
  try {
    return { email: unb64url(sub) };
  } catch {
    return null;
  }
}
