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
  Sparkline,
} from "@/components/admin/ui";
import {
  ArrowRightIcon,
  BoxIcon,
  CheckIcon,
  RefreshIcon,
  ShieldIcon,
  SheetIcon,
} from "@/components/ui/icons";
import { getAdminProducts } from "@/lib/catalog";
import { getAnalyticsSummary, getSyncRuns } from "@/lib/analytics/service";
import { parseDateRange } from "@/lib/analytics/range";
import { getStore } from "@/lib/db";
import { getStoredSettings } from "@/lib/settings";
import { getComplianceProgress } from "@/lib/compliance";
import { isDemoMode, isGoogleConfigured, getGoogleSheetId } from "@/lib/env";
import { formatDate, formatNumber, formatPercent, formatRelativeDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

interface OverviewPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminOverviewPage({ searchParams }: OverviewPageProps) {
  const params = await searchParams;
  const range = parseDateRange(params);

  const [summary, products, syncRuns, settings] = await Promise.all([
    getAnalyticsSummary(range),
    getAdminProducts(),
    getSyncRuns(5),
    getStoredSettings(),
  ]);

  let checklist: Record<string, boolean> = {};
  try {
    const store = await getStore();
    checklist = await store.getChecklist();
  } catch {
    checklist = {};
  }
  const compliance = getComplianceProgress(checklist);

  const published = products.filter((product) => product.published);
  const featured = published.filter((product) => product.featured).length;
  const missingImages = published.filter((product) => product.imageStatus === "missing").length;
  const lastSync = syncRuns[0];
  const topProducts = summary.products
    .filter((product) => product.views > 0 || product.clicks > 0)
    .slice(0, 5);
  const topCategories = summary.categories.filter((category) => category.views > 0).slice(0, 4);
  const googleReady = isGoogleConfigured() && Boolean(getGoogleSheetId());

  return (
    <div>
      <AdminPageHeader
        eyebrow="Overview"
        title="The editorial business, at a glance."
        description="Catalogue health, outbound interest, and compliance in one place. Figures below count clicks, not purchases."
        actions={
          <>
            <RangeFilter basePath="/admin" range={range} />
            <ExportCsvButton range={range} />
          </>
        }
      />

      {isDemoMode() ? (
        <div className="admin-banner admin-warning mb-5">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Demo mode is active.</strong> Analytics are seeded with
            clearly labelled demo events and the catalogue falls back to fixtures
            until Google Sheets credentials are connected.
          </p>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat
          label="Product views"
          value={formatNumber(summary.totalViews)}
          note={range.label}
        />
        <AdminStat
          label="Outbound clicks"
          value={formatNumber(summary.totalClicks)}
          note={`${formatPercent(summary.ctr)} click-through rate`}
          accent
        />
        <AdminStat
          label="Unique sessions"
          value={formatNumber(summary.uniqueSessions)}
          note="Daily-rotating pseudonymous hashes"
        />
        <AdminStat
          label="Published products"
          value={formatNumber(published.length)}
          note={`${featured} featured · ${published.length - featured} standard`}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_0.45fr]">
        <AdminCard
          title="Views and clicks"
          action={<span className="admin-chip">{range.label}</span>}
        >
          <Sparkline points={summary.daily} height={120} />
          {summary.isDemoData ? (
            <p className="mt-2 text-[0.65rem] text-[var(--admin-muted)]">
              Includes demo events. They are excluded from live reporting once
              demo mode is disabled.
            </p>
          ) : null}
        </AdminCard>

        <AdminCard title="Catalogue status">
          <div className="space-y-3 text-[0.78rem]">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[var(--admin-muted)]">
                <SheetIcon className="h-4 w-4" />
                Google source
              </span>
              <span className="font-semibold text-[var(--admin-ink)]">
                {googleReady ? "Connected" : "Not configured"}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[var(--admin-muted)]">
                <BoxIcon className="h-4 w-4" />
                Missing imagery
              </span>
              <span
                className="font-semibold"
                style={{ color: missingImages > 0 ? "var(--admin-accent)" : undefined }}
              >
                {missingImages}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[var(--admin-muted)]">
                <ShieldIcon className="h-4 w-4" />
                Mandatory checklist
              </span>
              <span className="font-semibold text-[var(--admin-ink)]">
                {compliance.mandatoryComplete}/{compliance.mandatoryTotal}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[var(--admin-muted)]">
                <CheckIcon className="h-4 w-4" />
                Amazon tag
              </span>
              <span className="font-mono text-[0.68rem] text-[var(--admin-ink)]">
                {settings.amazonTag || "unset"}
              </span>
            </div>
          </div>
          <div className="mt-4 border-t border-[var(--admin-line)] pt-3">
            <div className="flex items-center justify-between text-[0.65rem] text-[var(--admin-muted)]">
              <span>Compliance progress</span>
              <span>{compliance.percent}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#eae4d9]">
              <div
                className="h-full rounded-full bg-[var(--admin-accent)]"
                style={{ width: `${compliance.percent}%` }}
              />
            </div>
          </div>
          <Link
            href="/admin/compliance"
            className="mt-4 inline-flex items-center gap-1.5 text-[0.72rem] font-semibold text-[var(--admin-accent)]"
          >
            Open checklist
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </AdminCard>
      </div>

      <div className="mt-4">
        <AnalyticsDisclaimer />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <AdminCard
          title="Most viewed products"
          action={
            <Link
              href="/admin/performance"
              className="text-[0.68rem] font-semibold text-[var(--admin-accent)]"
            >
              Full report
            </Link>
          }
          padded={false}
        >
          {topProducts.length === 0 ? (
            <p className="p-4 text-xs text-[var(--admin-muted)]">
              No product interest recorded in this range yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Views</th>
                    <th>Clicks</th>
                    <th>CTR</th>
                  </tr>
                </thead>
                <tbody>
                  {topProducts.map((product) => (
                    <tr key={product.slug}>
                      <td>
                        <Link
                          href={`/products/${product.slug}`}
                          className="font-medium hover:text-[var(--admin-accent)]"
                        >
                          {product.name}
                        </Link>
                        <span className="block text-[0.65rem] text-[var(--admin-muted)]">
                          {product.category}
                        </span>
                      </td>
                      <td className="tabular-nums">{formatNumber(product.views)}</td>
                      <td className="tabular-nums">{formatNumber(product.clicks)}</td>
                      <td className="tabular-nums">{formatPercent(product.ctr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>

        <AdminCard title="Interest by category">
          <BarList
            rows={topCategories.map((category) => ({
              label: category.category,
              value: category.views,
              note: `${formatNumber(category.views)} views · ${formatPercent(category.ctr)}`,
            }))}
            emptyLabel="No category interest in this range."
          />
        </AdminCard>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <AdminCard
          title="Recent sync runs"
          action={
            <Link
              href="/admin/sync"
              className="text-[0.68rem] font-semibold text-[var(--admin-accent)]"
            >
              Sheet sync
            </Link>
          }
          padded={false}
        >
          {syncRuns.length === 0 ? (
            <div className="p-4">
              <p className="text-xs text-[var(--admin-muted)]">
                No sync has run yet. In demo mode the catalogue is served from
                fixtures, so the storefront is still complete.
              </p>
              <Link href="/admin/sync" className="btn admin-chip mt-3">
                <RefreshIcon className="h-3.5 w-3.5" />
                Run the first sync
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Started</th>
                    <th>Status</th>
                    <th>Source</th>
                    <th>Created</th>
                    <th>Updated</th>
                    <th>Skipped</th>
                  </tr>
                </thead>
                <tbody>
                  {syncRuns.map((run) => (
                    <tr key={run.id}>
                      <td className="whitespace-nowrap">
                        {formatDate(run.startedAt, {
                          month: "short",
                          day: "numeric",
                          hour: "numeric",
                          minute: "2-digit",
                        })}
                      </td>
                      <td>
                        <span
                          className="admin-chip capitalize"
                          data-active={run.status === "success" ? "true" : "false"}
                          style={
                            run.status === "partial"
                              ? { borderColor: "rgba(194,65,12,.35)", color: "#8a3a12" }
                              : run.status === "failed"
                                ? { borderColor: "rgba(185,28,28,.35)", color: "#991b1b" }
                                : undefined
                          }
                        >
                          {run.status}
                        </span>
                      </td>
                      <td className="capitalize">{run.source}</td>
                      <td className="tabular-nums">{run.created}</td>
                      <td className="tabular-nums">{run.updated}</td>
                      <td className="tabular-nums">{run.skipped}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>

        <AdminCard title="Next actions">
          <ul className="space-y-3 text-[0.78rem]">
            <li className="flex items-start gap-2.5">
              <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--admin-accent)]/10 font-mono text-[0.6rem] text-[var(--admin-accent)]">
                01
              </span>
              <div>
                <p className="font-medium text-[var(--admin-ink)]">
                  {googleReady ? "Review the latest diagnostics" : "Connect the Google source"}
                </p>
                <p className="text-[0.7rem] leading-relaxed text-[var(--admin-muted)]">
                  {googleReady
                    ? "Check missing images and affiliate-URL warnings before the next publish."
                    : "Add the service account, Sheet ID, and Drive folder ID to switch from fixtures to live inventory."}
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--admin-accent)]/10 font-mono text-[0.6rem] text-[var(--admin-accent)]">
                02
              </span>
              <div>
                <p className="font-medium text-[var(--admin-ink)]">Read the SEO audit</p>
                <p className="text-[0.7rem] leading-relaxed text-[var(--admin-muted)]">
                  Every product needs a unique title and description. The SEO
                  manager highlights anything shorter or longer than the useful
                  range.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--admin-accent)]/10 font-mono text-[0.6rem] text-[var(--admin-accent)]">
                03
              </span>
              <div>
                <p className="font-medium text-[var(--admin-ink)]">Verify compliance</p>
                <p className="text-[0.7rem] leading-relaxed text-[var(--admin-muted)]">
                  Affiliate disclosures, promotional properties, and correct link
                  attributes are tracked in the compliance checklist.
                </p>
              </div>
            </li>
          </ul>
          <div className="mt-4 border-t border-[var(--admin-line)] pt-3 text-[0.65rem] text-[var(--admin-muted)]">
            Last sync:{" "}
            {lastSync
              ? `${formatRelativeDate(lastSync.startedAt)} · ${lastSync.status}`
              : "never"}
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
