import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { PATH_HEADER } from "@/i18n/path-header";
import { OPERATOR_REALM, isOperator } from "@/lib/operator-auth";

// Fast redirect for signed-out visitors. Real authorization happens on the server for every page,
// action and API call; this only checks that a session cookie exists.
const APP_PREFIXES = [
  "/dashboard",
  "/jobs",
  "/schedule",
  "/approvals",
  "/customers",
  "/equipment",
  "/settings",
  "/notifications",
  "/onboarding",
];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // Next.js's own requests (such as the dev server's HMR websocket) pass untouched.
  if (pathname.startsWith("/_next/")) return NextResponse.next();
  // The operator page (ADR 025) asks for its password with a Basic auth challenge. Without OPERATOR_PASSWORD the
  // request goes on and the page answers 404; the page and its actions check the credentials again.
  if (pathname === "/operator" || pathname.startsWith("/operator/")) {
    const password = process.env.OPERATOR_PASSWORD;
    if (password && !(await isOperator(request.headers.get("authorization"), password))) {
      return new NextResponse("Authentication required", {
        status: 401,
        headers: { "WWW-Authenticate": OPERATOR_REALM, "Cache-Control": "no-store" },
      });
    }
  }
  // The request config picks the language by the part of the site (the customer portal has its own rules).
  const next = () => {
    const headers = new Headers(request.headers);
    headers.set(PATH_HEADER, pathname);
    return NextResponse.next({ request: { headers } });
  };
  if (!APP_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return next();
  if (getSessionCookie(request, { cookiePrefix: "fieldops" })) return next();
  const url = new URL("/sign-in", request.url);
  url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"] };
