import { NextRequest, NextResponse } from "next/server";

export default function proxy(req: NextRequest) {
  const refreshToken = req.cookies.get("refresh_token")?.value;
  const { pathname } = req.nextUrl;

  const isAuthRoute =
    pathname === "/login" || pathname.startsWith("/login/") ||
    pathname === "/signup" || pathname.startsWith("/signup/");

  const isProtectedRoute = pathname === "/" || pathname.startsWith("/profile");
  const isReauthRequest =
    pathname === "/login" && req.nextUrl.searchParams.get("reauth") === "1";

  if (refreshToken && isAuthRoute && !isReauthRequest) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (!refreshToken && isProtectedRoute) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
