import { NextResponse, type NextRequest } from "next/server";
import { verifyAdminPassword } from "@/lib/auth/password";
import { createSessionToken, SESSION_COOKIE, SESSION_TTL_SECONDS } from "@/lib/auth/token";
import {
  checkLoginAllowed,
  clearLoginFailures,
  recordLoginFailure,
} from "@/lib/auth/rate-limit";
import { getClientIp } from "@/lib/analytics/session";
import { isSameOrigin, noStoreJson } from "@/lib/auth/guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return noStoreJson({ error: "Invalid origin" }, 403);
  }

  const ip = getClientIp(request.headers) ?? "unknown";
  const rate = checkLoginAllowed(ip);
  if (!rate.allowed) {
    return new NextResponse(
      JSON.stringify({ error: "Too many attempts. Try again later." }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "Retry-After": String(rate.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      },
    );
  }

  let password = "";
  try {
    const body = (await request.json()) as { password?: unknown };
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return noStoreJson({ error: "Invalid request body" }, 400);
  }

  if (!password) {
    return noStoreJson({ error: "Password is required" }, 400);
  }

  const valid = await verifyAdminPassword(password);
  if (!valid) {
    recordLoginFailure(ip);
    return noStoreJson({ error: "Incorrect password" }, 401);
  }

  clearLoginFailures(ip);

  let token: string;
  try {
    token = await createSessionToken();
  } catch (error) {
    console.error("[trestify] admin session creation failed", error);
    return noStoreJson(
      {
        error:
          "Admin session secret is not configured. Set ADMIN_SESSION_SECRET to a 32+ character value.",
      },
      500,
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}
