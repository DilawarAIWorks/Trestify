import { NextResponse, type NextRequest } from "next/server";
import { guardAdminApi } from "@/lib/auth/guard";
import { getAnalyticsSummary } from "@/lib/analytics/service";
import { parseDateRange } from "@/lib/analytics/range";
import { getStore } from "@/lib/db";
import { slugify } from "@/lib/slug";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function row(values: (string | number | null | undefined)[]): string {
  return values.map(cell).join(",");
}

export async function GET(request: NextRequest) {
  const denied = await guardAdminApi();
  if (denied) return denied;

  const params: Record<string, string | undefined> = {};
  request.nextUrl.searchParams.forEach((value, key) => {
    params[key] = value;
  });
  const range = parseDateRange(params);
  const dataset = request.nextUrl.searchParams.get("dataset") || "products";
  const categoryFilter = request.nextUrl.searchParams.get("category");

  let csv = "";
  let filenamePart = "products";

  if (dataset === "clicks") {
    const store = await getStore();
    const clicks = await store.listClicks(range.from, range.to);
    filenamePart = "clicks";
    csv = [
      row([
        "clicked_at",
        "slug",
        "category",
        "country",
        "region",
        "city",
        "device_type",
        "referrer_domain",
        "is_demo",
      ]),
      ...clicks.map((event) =>
        row([
          event.createdAt,
          event.slug,
          event.category,
          event.country ?? "",
          event.region ?? "",
          event.city ?? "",
          event.deviceType,
          event.referrerDomain ?? "",
          event.isDemo ? "true" : "false",
        ]),
      ),
    ].join("\r\n");
  } else if (dataset === "countries") {
    const summary = await getAnalyticsSummary(range);
    filenamePart = "countries";
    csv = [
      row(["country", "views", "outbound_clicks", "click_through_rate_percent", "is_demo_data"]),
      ...summary.countries.map((country) =>
        row([
          country.country,
          country.views,
          country.clicks,
          ((country.clicks / Math.max(1, country.views)) * 100).toFixed(2),
          summary.isDemoData ? "true" : "false",
        ]),
      ),
    ].join("\r\n");
  } else {
    const summary = await getAnalyticsSummary(range);
    const rows =
      categoryFilter && categoryFilter !== "all"
        ? summary.products.filter(
            (product) => slugify(product.category) === slugify(categoryFilter),
          )
        : summary.products;
    filenamePart = "products";
    csv = [
      row([
        "slug",
        "name",
        "category",
        "views",
        "outbound_clicks",
        "click_through_rate_percent",
        "report_from",
        "report_to",
        "is_demo_data",
      ]),
      ...rows.map((product) =>
        row([
          product.slug,
          product.name,
          product.category,
          product.views,
          product.clicks,
          product.ctr.toFixed(2),
          range.from,
          range.to,
          summary.isDemoData ? "true" : "false",
        ]),
      ),
    ].join("\r\n");
  }

  const stamp = new Date().toISOString().slice(0, 10);
  const slug = slugify(range.label) || "range";
  const filename = `trestify-${filenamePart}-${stamp}-${slug}.csv`;

  return new NextResponse(`\uFEFF${csv}`, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
