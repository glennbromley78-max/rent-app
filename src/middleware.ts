import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  if (!req.auth) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
});

export const config = {
  matcher: [
    "/builder/:path*",
    "/dashboard/:path*",
    "/payments/:path*",
    "/lease/:path*",
    "/maintenance/:path*",
    "/notifications/:path*",
    "/landlord/:path*",
  ],
};
