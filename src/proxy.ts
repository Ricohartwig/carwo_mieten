import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/auth/admin-session";
import {
  RENTER_SESSION_COOKIE,
  verifyRenterSessionToken,
} from "@/lib/auth/renter-session";
import {
  frameAncestorsHeaderValue,
  isOriginAllowed,
  parseEmbedAllowedOrigins,
} from "@/lib/booking/embed-origins";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

function applyEmbedHeaders(request: NextRequest, response: NextResponse) {
  const allowed = parseEmbedAllowedOrigins();
  const origin = request.headers.get("origin");

  response.headers.set(
    "Content-Security-Policy",
    `frame-ancestors ${frameAncestorsHeaderValue(allowed)}`,
  );
  // CSP steuert Framing; X-Frame-Options würde Fremd-Hosts blockieren.
  response.headers.delete("X-Frame-Options");

  if (isOriginAllowed(origin, allowed)) {
    response.headers.set("Access-Control-Allow-Origin", origin!);
    response.headers.set("Vary", "Origin");
    response.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization",
    );
  }

  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // --- Öffentlicher Buchungsflow / Embed-Assets ---
  if (
    pathname === "/buchen" ||
    pathname.startsWith("/buchen/") ||
    pathname === "/embed/carwo-booking.js" ||
    pathname.startsWith("/embed/")
  ) {
    if (request.method === "OPTIONS") {
      const preflight = new NextResponse(null, { status: 204 });
      return applyEmbedHeaders(request, preflight);
    }
    const response = NextResponse.next();
    return applyEmbedHeaders(request, response);
  }

  // --- Admin ---
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
      const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
      if (await verifyAdminSessionToken(token)) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return NextResponse.next();
    }

    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    if (!(await verifyAdminSessionToken(token))) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // --- Mieter-Login: bei gültiger Session zum Dashboard ---
  if (pathname === "/login" || pathname.startsWith("/login/")) {
    const token = request.cookies.get(RENTER_SESSION_COOKIE)?.value;
    if (await verifyRenterSessionToken(token)) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // --- Mieter-Dashboard: Session erforderlich ---
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const token = request.cookies.get(RENTER_SESSION_COOKIE)?.value;
    if (!(await verifyRenterSessionToken(token))) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/login",
    "/login/:path*",
    "/dashboard",
    "/dashboard/:path*",
    "/buchen",
    "/buchen/:path*",
    "/embed",
    "/embed/:path*",
  ],
};
