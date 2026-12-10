import type { Metadata } from "next";
import {
  AdminCard,
  AdminPageHeader,
  AdminStat,
  AnalyticsDisclaimer,
  BarList,
  ExportCsvButton,
  RangeFilter,
  Sparkline,
} from "@/components/admin/ui";
import { ChartIcon, GaugeIcon, GlobeIcon } from "@/components/ui/icons";
import { getAnalyticsSummary } from "@/lib/analytics/service";
import { parseDateRange } from "@/lib/analytics/range";
import { getGa4Overview } from "@/lib/google/ga4";
import { getGa4PropertyId, isGoogleConfigured } from "@/lib/env";
import type { Ga4Overview } from "@/types/analytics";
import { formatNumber, formatPercent } from "@/lib/utils";

export const metadata: Metadata = { title: "Visitor Analytics" };

interface VisitorsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const DEVICE_LABELS: Record<string, string> = {
  desktop: "Desktop",
  mobile: "Mobile",
  tablet: "Tablet",
  unknown: "Unknown",
};

export default async function AdminVisitorsPage({ searchParams }: VisitorsPageProps) {
  const params = await searchParams;
  const range = parseDateRange(params);
  const summary = await getAnalyticsSummary(range);

  let ga4: Ga4Overview = { configured: false };
  if (getGa4PropertyId() && isGoogleConfigured()) {
    ga4 = await getGa4Overview(range.days);
  }

  const clickTotal = Math.max(1, summary.totalClicks);
  const busiestDay = [...summary.daily].sort((a, b) => b.views - a.views)[0];
  const paidOrReferral = summary.referrers.filter(
    (referrer) => referrer.domain !== "Direct / none",
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Audience"
        title="Visitor analytics"
        description="First-party page views and outbound clicks, plus optional consent-gated GA4 totals. Click data is an interest signal, never a sales report."
        actions={
          <>
            <RangeFilter basePath="/admin/visitors" range={range} />
            <ExportCsvButton range={range} />
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat label="Product views" value={formatNumber(summary.totalViews)} note={range.label} />
        <AdminStat
          label="Outbound clicks"
          value={formatNumber(summary.totalClicks)}
          note={`${formatPercent(summary.ctr)} click-through rate`}
          accent
        />
        <AdminStat
          label="Unique sessions"
          value={formatNumber(summary.uniqueSessions)}
          note="Pseudonymous, daily-rotating hashes"
        />
        <AdminStat
          label="Busiest day"
          value={busiestDay ? formatNumber(busiestDay.views) : "0"}
          note={busiestDay ? `${busiestDay.date} views` : "No views in range"}
        />
      </div>

      <div className="mt-4">
        <AnalyticsDisclaimer />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_0.4fr]">
        <AdminCard title="Daily views and clicks" action={<span className="admin-chip">{range.label}</span>}>
          <Sparkline points={summary.daily} height={150} />
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--admin-line)] pt-3 text-[0.7rem] text-[var(--admin-muted)] sm:grid-cols-4">
            <p>
              <span className="block text-[0.6rem] uppercase tracking-[0.08em]">Days</span>
              {summary.days}
            </p>
            <p>
              <span className="block text-[0.6rem] uppercase tracking-[0.08em]">Views / day</span>
              {(summary.totalViews / Math.max(1, summary.days)).toFixed(1)}
            </p>
            <p>
              <span className="block text-[0.6rem] uppercase tracking-[0.08em]">Clicks / day</span>
              {(summary.totalClicks / Math.max(1, summary.days)).toFixed(1)}
            </p>
            <p>
              <span className="block text-[0.6rem] uppercase tracking-[0.08em]">Demo data</span>
              {summary.isDemoData ? "Included" : "None"}
            </p>
          </div>
        </AdminCard>

        <AdminCard title="Devices (click events)">
          <BarList
            rows={summary.devices.map((device) => ({
              label: DEVICE_LABELS[device.device] ?? device.device,
              value: device.clicks,
              note: `${formatNumber(device.clicks)} · ${Math.round((device.clicks / clickTotal) * 100)}%`,
            }))}
            emptyLabel="No outbound clicks recorded in this range."
          />
        </AdminCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <AdminCard title="Referrers (outbound clicks)">
          <BarList
            rows={summary.referrers.slice(0, 8).map((referrer) => ({
              label: referrer.domain,
              value: referrer.clicks,
              note: formatNumber(referrer.clicks),
            }))}
            emptyLabel="No referrer data yet."
          />
        </AdminCard>

        <AdminCard title="Click by category">
          <BarList
            rows={summary.categories
              .filter((category) => category.clicks > 0)
              .slice(0, 8)
              .map((category) => ({
                label: category.category,
                value: category.clicks,
                note: `${formatNumber(category.clicks)} clicks · ${formatPercent(category.ctr)}`,
              }))}
            emptyLabel="No category clicks yet."
          />
        </AdminCard>

        <AdminCard title="Top pages by views">
          <BarList
            rows={summary.products
              .filter((product) => product.views > 0)
              .slice(0, 8)
              .map((product) => ({
                label: product.name,
                value: product.views,
                note: formatNumber(product.views),
              }))}
            emptyLabel="No product views yet."
          />
        </AdminCard>
      </div>

      <div className="mt-4">
        <AdminCard
          title="Google Analytics 4 (optional)"
          action={
            <span className="flex items-center gap-1.5 text-[0.65rem] text-[var(--admin-muted)]">
              <ChartIcon className="h-3.5 w-3.5" />
              Consent-gated
            </span>
          }
        >
          {!ga4.configured ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-2xl text-[0.78rem] leading-relaxed text-[var(--admin-muted)]">
                <p>
                  <strong className="text-[var(--admin-ink)]">GA4 is not connected.</strong>{" "}
                  The first-party click tracking above works without it. To add
                  session and acquisition reporting, set{" "}
                  <code className="font-mono">NEXT_PUBLIC_GA_MEASUREMENT_ID</code>{" "}
                  and{" "}
                  <code className="font-mono">GA4_PROPERTY_ID</code>, then grant the
                  service account Viewer access to the GA4 property.
                </p>
                <p className="mt-2 flex items-start gap-2">
                  <GaugeIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  GA4 loads only after a visitor explicitly allows analytics. The
                  private click counter never depends on GA4 consent.
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2 text-[0.7rem] text-[var(--admin-muted)]">
                <GlobeIcon className="h-4 w-4" />
                No GA4 script on the public site without consent.
              </div>
            </div>
          ) : ga4.error ? (
            <div className="admin-banner admin-warning">
              <ChartIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <strong>GA4 could not be read.</strong> {ga4.error}. The
                first-party figures on this page are unaffected.
              </p>
            </div>
          ) : ga4.totals ? (
            <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <p className="admin-kpi-label">Active users</p>
                  <p className="admin-kpi-value mt-1">{formatNumber(ga4.totals.activeUsers)}</p>
                </div>
                <div>
                  <p className="admin-kpi-label">Sessions</p>
                  <p className="admin-kpi-value mt-1">{formatNumber(ga4.totals.sessions)}</p>
                </div>
                <div>
                  <p className="admin-kpi-label">Page views</p>
                  <p className="admin-kpi-value mt-1">{formatNumber(ga4.totals.screenPageViews)}</p>
                </div>
                <div>
                  <p className="admin-kpi-label">New users</p>
                  <p className="admin-kpi-value mt-1">{formatNumber(ga4.totals.newUsers)}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="admin-card-title mb-2">Sources</p>
                  <BarList
                    rows={(ga4.sources ?? []).map((source) => ({
                      label: source.source,
                      value: source.sessions,
                      note: formatNumber(source.sessions),
                    }))}
                    emptyLabel="No GA4 source rows."
                  />
                </div>
                <div>
                  <p className="admin-card-title mb-2">Devices</p>
                  <BarList
                    rows={(ga4.devices ?? []).map((device) => ({
                      label: device.device,
                      value: device.activeUsers,
                      note: formatNumber(device.activeUsers),
                    }))}
                    emptyLabel="No GA4 device rows."
                  />
                </div>
              </div>
            </div>
          ) : (
            <p className="text-[0.78rem] text-[var(--admin-muted)]">
              GA4 is configured, but no rows were returned for this range.
            </p>
          )}
        </AdminCard>
      </div>

      <div className="mt-4">
        <AdminCard title="Reading these numbers">
          <div className="grid gap-4 text-[0.74rem] leading-relaxed text-[var(--admin-muted)] md:grid-cols-3">
            <p>
              <strong className="text-[var(--admin-ink)]">Views.</strong> One row is
              written per product page view, with a session dedupe guard in the
              browser and bot filtering on the server.
            </p>
            <p>
              <strong className="text-[var(--admin-ink)]">Clicks.</strong> One row is
              written when a visitor follows a tracked outbound link. A click is
              not a purchase.
            </p>
            <p>
              <strong className="text-[var(--admin-ink)]">Unique sessions.</strong>{" "}
              A daily-rotating hash of IP + user agent + server secret. It cannot
              be reversed into a visitor identity and is not stored anywhere else.
            </p>
          </div>
          {paidOrReferral.length === 0 && summary.totalClicks > 0 ? (
            <p className="mt-3 text-[0.68rem] text-[var(--admin-muted)]">
              All recorded clicks currently have no external referrer. That is
              expected for direct visits and privacy-stripped links.
            </p>
          ) : null}
        </AdminCard>
      </div>
    </div>
  );
}
