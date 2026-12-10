import { NextResponse, type NextRequest } from "next/server";
import { getProductBySlug } from "@/lib/catalog";
import { getStore } from "@/lib/db";
import { isValidAmazonAffiliateUrl, parseAmazonAffiliateUrl } from "@/lib/amazon";
import { getAmazonTag } from "@/lib/env";
import {
  getDeviceType,
  getEdgeGeo,
  getReferrerDomain,
  isBotUserAgent,
} from "@/lib/analytics/geo";
import { getClientIp, hashSession } from "@/lib/analytics/session";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import type { ClickEvent } from "@/types/analytics";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NOINDEX_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store, max-age=0",
};

async function handler(request: NextRequest, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;

  // Allowlist-only destination: the URL comes from the synced catalogue, never
  // from the request. Unknown or unpublished slugs fail closed.
  const product = await getProductBySlug(slug);
  if (!product || !product.published) {
    return new NextResponse("Product not found", {
      status: 404,
      headers: NOINDEX_HEADERS,
    });
  }

  const expectedTag = getAmazonTag();
  if (!isValidAmazonAffiliateUrl(product.affiliateUrl, expectedTag)) {
    console.error("[trestify] blocked outbound redirect with invalid affiliate URL", {
      slug,
    });
    return new NextResponse("Affiliate link unavailable", {
      status: 503,
      headers: NOINDEX_HEADERS,
    });
  }

  const parsed = parseAmazonAffiliateUrl(product.affiliateUrl);
  if (!parsed) {
    return new NextResponse("Affiliate link unavailable", {
      status: 503,
      headers: NOINDEX_HEADERS,
    });
  }
  if (parsed.url.protocol === "http:") parsed.url.protocol = "https:";

  const userAgent = request.headers.get("user-agent");
  const isBot = isBotUserAgent(userAgent);
  const ip = getClientIp(request.headers);
  if (request.method === "GET" && !isBot && checkRateLimit(`out:${ip ?? "unknown"}`, 40, 60_000).allowed) {
    try {
      const geo = getEdgeGeo(request.headers);
      const sessionHash = await hashSession(ip, userAgent, "click");
      const event: ClickEvent = {
        id: crypto.randomUUID(),
        productId: product.id,
        slug: product.slug,
        category: product.category,
        createdAt: new Date().toISOString(),
        country: geo.country,
        region: geo.region,
        city: geo.city,
        deviceType: getDeviceType(userAgent),
        referrerDomain: getReferrerDomain(request.headers.get("referer")),
        sessionHash,
        isDemo: false,
      };
      const store = await getStore();
      await store.insertClicks([event]);
    } catch (error) {
      // Analytics must never block the outbound redirect.
      console.error("[trestify] click tracking failed", error);
    }
  }

  return NextResponse.redirect(parsed.url.toString(), { status: 302, headers: NOINDEX_HEADERS });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  return handler(request, context);
}

export async function HEAD(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  return handler(request, context);
}
