import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { hasAdminSession } from "@/lib/auth/session";

/**
 * Defense-in-depth for admin API routes. Middleware already blocks
 * unauthenticated requests, but each mutation checks the signed session again
 * so a middleware matcher change cannot silently expose a write endpoint.
 */
export async function guardAdminApi(): Promise<NextResponse | null> {
  if (await hasAdminSession()) return null;
  return NextResponse.json(
    { error: "Authentication required" },
    {
      status: 401,
      headers: {
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    },
  );
}

/** Rejects cross-site form posts even if a browser sends cookies. */
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const host = request.headers.get("host");
    return Boolean(host) && originUrl.host === host;
  } catch {
    return false;
  }
}

export function noStoreJson(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
