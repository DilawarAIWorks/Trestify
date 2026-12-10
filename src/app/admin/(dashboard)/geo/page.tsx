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
import { GlobeIcon, ShieldIcon } from "@/components/ui/icons";
import { getAnalyticsSummary } from "@/lib/analytics/service";
import { parseDateRange } from "@/lib/analytics/range";
import { formatNumber, formatPercent } from "@/lib/utils";

export const metadata: Metadata = { title: "Geographic Analytics" };

interface GeoPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminGeoPage({ searchParams }: GeoPageProps) {
  const params = await searchParams;
  const range = parseDateRange(params);
  const summary = await getAnalyticsSummary(range);

  const clickCountries = summary.countries.filter((country) => country.clicks > 0);
  const topCountry = [...summary.countries].sort(
    (a, b) => b.views + b.clicks - (a.views + a.clicks),
  )[0];
  const topCity = summary.cities[0];
  const countriesReached = summary.countries.filter(
    (country) => country.country !== "Unknown",
  ).length;

  return (
    <div>
      <AdminPageHeader
        eyebrow="Audience"
        title="Geographic analytics"
        description="Approximate country and city attribution from Cloudflare's edge headers. No third-party geo lookup, no precise location, no raw IP storage."
        actions={
          <>
            <RangeFilter basePath="/admin/geo" range={range} />
            <ExportCsvButton range={range} />
          </>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat
          label="Countries reached"
          value={formatNumber(countriesReached)}
          note={range.label}
        />
        <AdminStat
          label="Most active country"
          value={topCountry ? topCountry.country : "—"}
          note={
            topCountry
              ? `${formatNumber(topCountry.views)} views · ${formatNumber(topCountry.clicks)} clicks`
              : "No events in range"
          }
        />
        <AdminStat
          label="Top city by clicks"
          value={topCity ? topCity.city : "—"}
          note={
            topCity
              ? `${topCity.country} · ${formatNumber(topCity.clicks)} clicks`
              : "City is often absent at the edge"
          }
        />
        <AdminStat
          label="Countries with clicks"
          value={formatNumber(clickCountries.length)}
          note="Outbound interest, not purchases"
          accent
        />
      </div>

      <div className="mb-4">
        <AnalyticsDisclaimer />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <AdminCard title="Country performance" padded={false}>
          {summary.countries.length === 0 ? (
            <p className="p-4 text-xs text-[var(--admin-muted)]">
              No geographic data in this range.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Country</th>
                    <th>Views</th>
                    <th>Clicks</th>
                    <th>CTR</th>
                    <th>Share of clicks</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.countries.map((country) => {
                    const ctr =
                      country.views > 0 ? (country.clicks / country.views) * 100 : 0;
                    const share =
                      summary.totalClicks > 0
                        ? (country.clicks / summary.totalClicks) * 100
                        : 0;
                    return (
                      <tr key={country.country}>
                        <td className="font-medium">{country.country}</td>
                        <td className="tabular-nums">{formatNumber(country.views)}</td>
                        <td className="tabular-nums">{formatNumber(country.clicks)}</td>
                        <td className="tabular-nums">{formatPercent(ctr)}</td>
                        <td className="min-w-[8rem]">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#eae4d9]">
                              <div
                                className="h-full rounded-full bg-[var(--admin-accent)]/75"
                                style={{ width: `${Math.max(2, share)}%` }}
                              />
                            </div>
                            <span className="w-10 text-right text-[0.65rem] tabular-nums text-[var(--admin-muted)]">
                              {share.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>

        <div className="space-y-4">
          <AdminCard title="Top cities (outbound clicks)">
            <BarList
              rows={summary.cities.slice(0, 12).map((city) => ({
                label: `${city.city}, ${city.country}`,
                value: city.clicks,
                note: formatNumber(city.clicks),
              }))}
              emptyLabel="Cloudflare does not always provide a city. Country data remains available."
            />
          </AdminCard>

          <AdminCard title="How attribution works">
            <div className="space-y-3 text-[0.74rem] leading-relaxed text-[var(--admin-muted)]">
              <p className="flex items-start gap-2">
                <GlobeIcon className="mt-0.5 h-4 w-4 shrink-0" />
                Cloudflare supplies{" "}
                <code className="font-mono text-[0.68rem]">cf-ipcountry</code> and,
                where available, city headers at the edge.
              </p>
              <p className="flex items-start gap-2">
                <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
                Trestify reads those headers directly. It never calls a
                third-party geolocation service and never stores the originating
                IP address.
              </p>
              <p>
                In local development the headers are absent, so events appear as{" "}
                <strong className="text-[var(--admin-ink)]">Unknown</strong>. Demo
                analytics are seeded with representative countries so the console
                can be evaluated before deployment.
              </p>
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
