import { consentCookie } from "@/lib/consent";
import { NextResponse, type NextRequest } from "next/server";
import { getCatalogProducts } from "@/lib/catalog";
import { getStore } from "@/lib/db";
import { getClientIp, hashSession } from "@/lib/analytics/session";
import {
  getDeviceType,
  getEdgeGeo,
  isBotUserAgent,
} from "@/lib/analytics/geo";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import type { ViewEvent } from "@/types/analytics";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface Payload {
  slug?: unknown;
}

export async function POST(request: NextRequest) {
  if (request.cookies.get(consentCookie)?.value !== "granted") {
    return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`view:${ip ?? "unknown"}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false },
      { status: 429, headers: { "Cache-Control": "no-store" } },
    );
  }

  let payload: Payload;
  try {
    payload = (await request.json()) as Payload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const slug = typeof payload.slug === "string" ? payload.slug.trim() : "";
  if (!slug) {
    return NextResponse.json(
      { ok: false, error: "Missing slug" },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const products = await getCatalogProducts();
  const product = products.find((item) => item.slug === slug);
  if (!product) {
    // 204 must not carry a body; unknown slugs are silently ignored.
    return new NextResponse(null, {
      status: 204,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const userAgent = request.headers.get("user-agent");
  if (isBotUserAgent(userAgent)) {
    return NextResponse.json(
      { ok: true, recorded: false },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const geo = getEdgeGeo(request.headers);
    const sessionHash = await hashSession(ip, userAgent, "view");
    const event: ViewEvent = {
      id: crypto.randomUUID(),
      productId: product.id,
      slug: product.slug,
      category: product.category,
      createdAt: new Date().toISOString(),
      country: geo.country,
      deviceType: getDeviceType(userAgent),
      sessionHash,
      isDemo: false,
    };
    const store = await getStore();
    await store.insertViews([event]);
  } catch (error) {
    console.error("[trestify] view tracking failed", error);
    return NextResponse.json(
      { ok: false },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { ok: true, recorded: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
