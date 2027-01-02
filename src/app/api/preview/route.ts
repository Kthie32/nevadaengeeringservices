import { cookies, draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/server/auth/session";

/** Admin-only: turn on preview (Draft Mode) and open a page — shows unpublished drafts. */
export async function GET(req: NextRequest) {
  if (!(await verifySessionToken(cookies().get(SESSION_COOKIE)?.value))) return new NextResponse("Please log in to the admin first.", { status: 401 });
  const path = req.nextUrl.searchParams.get("path") ?? "/";
  const safe = path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/admin") ? path : "/";
  draftMode().enable();
  return NextResponse.redirect(new URL(safe, req.url));
}
