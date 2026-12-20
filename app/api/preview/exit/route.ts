import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

/** Leave preview: back to the published website. */
export async function GET(req: NextRequest) {
  draftMode().disable();
  const path = req.nextUrl.searchParams.get("path") ?? "/";
  return NextResponse.redirect(new URL(path.startsWith("/") && !path.startsWith("//") ? path : "/", req.url));
}
