import { NextResponse, type NextRequest } from "next/server";
import { getCatalogProducts } from "@/lib/catalog";
import { checkRateLimit } from "@/lib/auth/rate-limit";
import { getClientIp } from "@/lib/analytics/session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const ip = getClientIp(request.headers) ?? "unknown";
  const limit = checkRateLimit(`search:${ip}`, 90, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many searches. Try again in a moment." },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      },
    );
  }

  const query = (request.nextUrl.searchParams.get("q") ?? "").trim();
  const limitParam = Number(request.nextUrl.searchParams.get("limit") ?? 8);
  const take = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 20) : 8;

  if (query.length < 2) {
    return NextResponse.json(
      { query, results: [] },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const needle = query.toLowerCase();
  const tokens = needle.split(/\s+/).filter(Boolean);
  const products = await getCatalogProducts();

  const scored = products
    .map((product) => {
      const name = product.name.toLowerCase();
      const brand = (product.brand ?? "").toLowerCase();
      const category = product.category.toLowerCase();
      const subcategory = (product.subcategory ?? "").toLowerCase();
      const keywords = product.keywords.join(" ").toLowerCase();
      const description = product.description.toLowerCase();
      const haystack = `${name} ${brand} ${category} ${subcategory} ${keywords} ${description}`;
      if (!tokens.every((token) => haystack.includes(token))) return null;
      let score = 0;
      if (name.startsWith(needle)) score += 12;
      if (name.includes(needle)) score += 8;
      if (brand.includes(needle)) score += 4;
      if (keywords.includes(needle)) score += 3;
      if (category.includes(needle)) score += 2;
      if (product.featured) score += 1;
      return { product, score };
    })
    .filter((entry): entry is { product: (typeof products)[number]; score: number } =>
      Boolean(entry),
    )
    .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name))
    .slice(0, take);

  return NextResponse.json(
    {
      query,
      results: scored.map(({ product }) => ({
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        category: product.category,
        image: product.image,
        imageStatus: product.imageStatus,
      })),
    },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );
}
