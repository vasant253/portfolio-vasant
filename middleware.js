import { NextResponse } from "next/server";
import { verifySession, COOKIE } from "./lib/auth";

export async function middleware(req) {
  const token = req.cookies.get(COOKIE)?.value;
  const session = await verifySession(token);

  if (!session) {
    const url = new URL("/login", req.url);
    url.searchParams.set("from", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
