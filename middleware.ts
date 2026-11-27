import { NextResponse, type NextRequest } from "next/server";
import { sessionCookie, verifySessionToken } from "@/lib/auth";

/**
 * Tashqi vosita (skript, yordamchi) `Authorization: Bearer <CRON_SECRET>`
 * bilan kira oladigan admin API yo'llari. Ro'yxat ataylab tor —
 * boshqa /api/admin yo'llari faqat sessiya cookie'si bilan ochiladi.
 */
const BEARER_PATHS = ["/api/admin/news"];

function bearerAuthorized(request: NextRequest): boolean {
  const path = request.nextUrl.pathname;
  if (!BEARER_PATHS.some((p) => path === p || path.startsWith(`${p}/`))) return false;
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

/** /admin va /api/admin ni himoyalaydi. */
export async function middleware(request: NextRequest) {
  const token = request.cookies.get(sessionCookie.name)?.value;
  const authorized = (await verifySessionToken(token)) || bearerAuthorized(request);

  if (authorized) return NextResponse.next();

  // API uchun JSON, sahifalar uchun login'ga yo'naltirish
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Ruxsat yo'q." }, { status: 401 });
  }

  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
