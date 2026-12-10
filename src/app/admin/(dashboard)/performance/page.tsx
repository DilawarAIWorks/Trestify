import Link from "next/link";
import type { Metadata } from "next";
import {
  AdminCard,
  AdminPageHeader,
  AdminStat,
  AnalyticsDisclaimer,
  BarList,
  ExportCsvButton,
  RangeFilter,
} from "@/components/admin/ui";
import { ArrowRightIcon, ChartIcon, ExternalIcon, ShieldIcon } from "@/components/ui/icons";
import { getAnalyticsSummary } from "@/lib/analytics/service";
import { parseDateRange } from "@/lib/analytics/range";
import { formatNumber, formatPercent } from "@/lib/utils";
import { slugify } from "@/lib/slug";

export const metadata: Metadata = { title: "Product Performance" };

interface PerformancePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminPerformancePage({ searchParams }: PerformancePageProps) {
  const params = await searchParams;
  const range = parseDateRange(params);
  const summary = await getAnalyticsSummary(range);
  const activeCategory = first(params.category) ?? "all";

  const categories = summary.categories.filter(
    (category) => category.views > 0 || category.clicks > 0,
  );
  const filteredProducts =
    activeCategory === "all"
      ? summary.products
      : summary.products.filter(
          (product) => slugify(product.category) === slugify(activeCategory),
        );

  const viewedProducts = filteredProducts.filter((product) => product.views > 0);
  const lowClick = filteredProducts.filter((product) => product.lowClick);
  const bestCtr = [...viewedProducts]
    .filter((product) => product.views >= 10)
    .sort((a, b) => b.ctr - a.ctr)[0];

  const rangeQuery = new URLSearchParams();
  if (range.preset !== "30d") rangeQuery.set("range", range.preset);
  if (range.preset === "custom") {
    rangeQuery.set("from", range.from.slice(0, 10));
    rangeQuery.set("to", new Date(new Date(range.to).getTime() - 86_400_000).toISOString().slice(0, 10));
  }

  function categoryHref(category: string): string {
    const query = new URLSearchParams(rangeQuery);
    if (category !== "all") query.set("category", category);
    const suffix = query.toString();
    return `/admin/performance${suffix ? `?${suffix}` : ""}`;
  }

  return (
    <div>
      <AdminPageHeader
        eyebrow="Audience"
        title="Product performance"
        description="Which notes earn attention, and which earn a click through to Amazon. The report is deliberately clicks-only: Amazon Associates owns purchase data."
        actions={
          <>
            <RangeFilter basePath="/admin/performance" range={range} />
            <ExportCsvButton range={range} category={activeCategory === "all" ? undefined : activeCategory} />
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat label="Total views" value={formatNumber(summary.totalViews)} note={range.label} />
        <AdminStat
          label="Outbound clicks"
          value={formatNumber(summary.totalClicks)}
          note={`${formatPercent(summary.ctr)} overall CTR`}
          accent
        />
        <AdminStat
          label="Best CTR (10+ views)"
          value={bestCtr ? formatPercent(bestCtr.ctr) : "—"}
          note={bestCtr ? bestCtr.name : "Not enough data yet"}
        />
        <AdminStat
          label="High-view / low-click"
          value={formatNumber(lowClick.length)}
          note="25+ views with under 1% CTR"
          accent={lowClick.length > 0}
        />
      </div>

      <div className="mb-4">
        <AnalyticsDisclaimer />
      </div>

      {lowClick.length > 0 ? (
        <div className="admin-banner admin-warning mb-4">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p>
              <strong>{lowClick.length} products are receiving views without clicks.</strong>{" "}
              Review the note, the CTA placement, and whether the product still
              fits the category.
            </p>
            <p className="mt-1 text-[0.7rem]">
              {lowClick
                .slice(0, 4)
                .map((product) => product.name)
                .join(" · ")}
              {lowClick.length > 4 ? ` · +${lowClick.length - 4} more` : ""}
            </p>
          </div>
        </div>
      ) : null}

      <div className="mb-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
        <Link href={categoryHref("all")} className="admin-chip" data-active={activeCategory === "all" ? "true" : "false"}>
          All categories
        </Link>
        {categories.map((category) => (
          <Link
            key={category.slug}
            href={categoryHref(category.category)}
            className="admin-chip"
            data-active={activeCategory === category.category ? "true" : "false"}
          >
            {category.category}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <AdminCard title="Product report" padded={false}>
          {viewedProducts.length === 0 ? (
            <p className="p-4 text-xs text-[var(--admin-muted)]">
              No product views in this range{activeCategory !== "all" ? " for this category" : ""}.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Views</th>
                    <th>Clicks</th>
                    <th>CTR</th>
                    <th>Signal</th>
                    <th className="text-right">Open</th>
                  </tr>
                </thead>
                <tbody>
                  {viewedProducts.map((product) => (
                    <tr key={product.slug}>
                      <td className="font-medium">{product.name}</td>
                      <td className="text-[0.72rem] text-[var(--admin-muted)]">
                        {product.category}
                      </td>
                      <td className="tabular-nums">{formatNumber(product.views)}</td>
                      <td className="tabular-nums">{formatNumber(product.clicks)}</td>
                      <td className="tabular-nums">{formatPercent(product.ctr)}</td>
                      <td>
                        {product.lowClick ? (
                          <span
                            className="admin-chip"
                            style={{ borderColor: "rgba(194,65,12,.35)", color: "#8a3a12" }}
                          >
                            Review
                          </span>
                        ) : product.clicks > 0 ? (
                          <span className="admin-chip" data-active="true">
                            Converting interest
                          </span>
                        ) : (
                          <span className="admin-chip">No clicks yet</span>
                        )}
                      </td>
                      <td className="text-right">
                        <Link
                          href={`/products/${product.slug}`}
                          target="_blank"
                          rel="noopener"
                          className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-[var(--admin-accent)]"
                        >
                          View
                          <ExternalIcon className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>

        <div className="space-y-4">
          <AdminCard title="Category clicks">
            <BarList
              rows={summary.categories
                .filter((category) => category.clicks > 0)
                .slice(0, 8)
                .map((category) => ({
                  label: category.category,
                  value: category.clicks,
                  note: `${formatNumber(category.clicks)} clicks · ${formatPercent(category.ctr)}`,
                }))}
              emptyLabel="No category clicks in this range."
            />
          </AdminCard>

          <AdminCard title="Products without views">
            <p className="text-[0.74rem] leading-relaxed text-[var(--admin-muted)]">
              {summary.products.filter((product) => product.views === 0).length} of{" "}
              {summary.products.length} catalogue entries received no views in
              this range. That is normal for long-tail inventory, but a new or
              featured product with zero views is worth checking.
            </p>
            <div className="mt-3 space-y-1.5">
              {summary.products
                .filter((product) => product.views === 0)
                .slice(0, 5)
                .map((product) => (
                  <p key={product.slug} className="flex items-center justify-between gap-2 text-[0.7rem]">
                    <span className="truncate text-[var(--admin-muted)]">{product.name}</span>
                    <Link
                      href={`/products/${product.slug}`}
                      target="_blank"
                      rel="noopener"
                      className="shrink-0 font-semibold text-[var(--admin-accent)]"
                    >
                      Check
                    </Link>
                  </p>
                ))}
            </div>
          </AdminCard>

          <AdminCard title="Reporting boundary">
            <div className="text-[0.74rem] leading-relaxed text-[var(--admin-muted)]">
              <p className="flex items-start gap-2">
                <ChartIcon className="mt-0.5 h-4 w-4 shrink-0" />
                This table ends at the outbound click. Purchases, shipping,
                returns, and commission live in Amazon Associates Central.
              </p>
              <Link
                href="/admin/settings"
                className="mt-3 inline-flex items-center gap-1.5 text-[0.7rem] font-semibold text-[var(--admin-accent)]"
              >
                Promotional properties
                <ArrowRightIcon className="h-3 w-3" />
              </Link>
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
