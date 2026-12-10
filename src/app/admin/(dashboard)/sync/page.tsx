import type { Metadata } from "next";
import { AdminCard, AdminPageHeader, AdminStat } from "@/components/admin/ui";
import { SyncPanel } from "@/components/admin/sync-panel";
import { SheetIcon, ShieldIcon, CheckIcon } from "@/components/ui/icons";
import { getSyncRuns } from "@/lib/analytics/service";
import {
  getAmazonTag,
  getGoogleDriveImagesFolderId,
  getGoogleSheetId,
  getGoogleSheetTab,
  isDemoMode,
  isGoogleConfigured,
} from "@/lib/env";
import { isGoogleSyncReady } from "@/lib/sync/sources";
import { formatDate, formatRelativeDate, formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Sheet Sync" };

function StatusLine({
  label,
  value,
  ok,
}: {
  label: string;
  value: string;
  ok?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[var(--admin-line)] py-2.5 last:border-0">
      <dt className="text-[0.74rem] text-[var(--admin-muted)]">{label}</dt>
      <dd className="text-right text-[0.74rem] font-medium text-[var(--admin-ink)]">
        <span
          className={
            ok === false
              ? "inline-flex items-center gap-1.5 text-[var(--admin-accent)]"
              : "inline-flex items-center gap-1.5"
          }
        >
          {ok === true ? <CheckIcon className="h-3.5 w-3.5 text-emerald-700" /> : null}
          {value}
        </span>
      </dd>
    </div>
  );
}

export default async function AdminSyncPage() {
  const runs = await getSyncRuns(25);
  const demoMode = isDemoMode();
  const googleConfigured = isGoogleConfigured();
  const sheetConfigured = Boolean(getGoogleSheetId());
  const driveConfigured = Boolean(getGoogleDriveImagesFolderId());
  const ready = isGoogleSyncReady();
  const latest = runs[0];
  const totalCreated = runs.reduce((sum, run) => sum + run.created, 0);
  const totalUpdated = runs.reduce((sum, run) => sum + run.updated, 0);
  const totalSkipped = runs.reduce((sum, run) => sum + run.skipped, 0);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Synchronisation"
        title="Google Sheets sync"
        description="Validate the sheet, match Drive images, and publish the catalogue atomically. The previous catalogue is kept whenever a sync fails."
      />

      {demoMode ? (
        <div className="admin-banner admin-warning mb-4">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Demo mode.</strong> Sync reads the local fixture dataset. Set{" "}
            <code className="font-mono">DEMO_MODE=false</code>, add Google
            credentials, and restart to publish from Sheets.
          </p>
        </div>
      ) : null}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat
          label="Source status"
          value={ready ? "Google connected" : demoMode ? "Demo fixtures" : "Not configured"}
          note={ready ? "Sheet + service account ready" : "Live sync unavailable"}
          accent={!ready && !demoMode}
        />
        <AdminStat label="Created (recent runs)" value={formatNumber(totalCreated)} />
        <AdminStat label="Updated (recent runs)" value={formatNumber(totalUpdated)} />
        <AdminStat
          label="Skipped rows"
          value={formatNumber(totalSkipped)}
          note="Invalid, unpublished, or duplicate"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <SyncPanel demoMode={demoMode} />

          <AdminCard title="Recent runs" padded={false}>
            {runs.length === 0 ? (
              <p className="p-4 text-xs text-[var(--admin-muted)]">
                No sync runs recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Run</th>
                      <th>Status</th>
                      <th>Fetched</th>
                      <th>Created</th>
                      <th>Updated</th>
                      <th>Unpublished</th>
                      <th>Skipped</th>
                      <th>Diagnostics</th>
                    </tr>
                  </thead>
                  <tbody>
                    {runs.map((run) => (
                      <tr key={run.id}>
                        <td className="whitespace-nowrap">
                          <span className="block font-medium">
                            {formatDate(run.startedAt, {
                              month: "short",
                              day: "numeric",
                              hour: "numeric",
                              minute: "2-digit",
                            })}
                          </span>
                          <span className="text-[0.65rem] capitalize text-[var(--admin-muted)]">
                            {run.source} · {formatRelativeDate(run.startedAt)}
                          </span>
                        </td>
                        <td>
                          <span
                            className="admin-chip capitalize"
                            data-active={run.status === "success" ? "true" : "false"}
                            style={
                              run.status === "failed"
                                ? { borderColor: "rgba(185,28,28,.35)", color: "#991b1b" }
                                : run.status === "partial"
                                  ? { borderColor: "rgba(194,65,12,.35)", color: "#8a3a12" }
                                  : undefined
                            }
                          >
                            {run.status}
                          </span>
                        </td>
                        <td className="tabular-nums">{run.fetched}</td>
                        <td className="tabular-nums">{run.created}</td>
                        <td className="tabular-nums">{run.updated}</td>
                        <td className="tabular-nums">{run.unpublished}</td>
                        <td className="tabular-nums">{run.skipped}</td>
                        <td>
                          {run.errors.length + run.diagnostics.length > 0 ? (
                            <details className="min-w-[10rem]">
                              <summary className="cursor-pointer text-[0.7rem] font-semibold text-[var(--admin-accent)]">
                                View ({run.errors.length + run.diagnostics.length})
                              </summary>
                              <ul className="mt-1.5 space-y-2 text-[0.68rem] leading-relaxed text-[var(--admin-muted)]">
                                {run.errors.map((error) => (
                                  <li key={error} className="text-red-800">
                                    {error}
                                  </li>
                                ))}
                                {run.diagnostics.map((diagnostic, index) => (
                                  <li key={`${run.id}-${index}`}>
                                    <span className="font-mono text-[0.6rem] uppercase text-[var(--admin-accent)]">
                                      {diagnostic.type.replace(/_/g, " ")}
                                    </span>
                                    <br />
                                    {diagnostic.message}
                                  </li>
                                ))}
                              </ul>
                            </details>
                          ) : (
                            <span className="text-[0.68rem] text-[var(--admin-muted)]">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminCard>

          {latest ? (
            <AdminCard title="Latest run detail">
              <p className="text-[0.78rem] leading-relaxed text-[var(--admin-muted)]">
                Finished{" "}
                {latest.finishedAt
                  ? formatDate(latest.finishedAt, {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })
                  : "while running"}
                .{" "}
                {latest.status === "success"
                  ? "Every row validated and the catalogue was replaced cleanly."
                  : latest.status === "partial"
                    ? "The catalogue was replaced, but some rows had diagnostics. Review them above before relying on the new data."
                    : latest.status === "failed"
                      ? "The sync failed before replacement. The previous catalogue remains live."
                      : "The sync is still running."}
              </p>
            </AdminCard>
          ) : null}
        </div>

        <div className="space-y-4">
          <AdminCard title="Configuration">
            <dl>
              <StatusLine
                label="Google service account"
                value={googleConfigured ? "Configured" : "Missing"}
                ok={googleConfigured}
              />
              <StatusLine
                label="Sheet ID"
                value={getGoogleSheetId() || "Missing"}
                ok={sheetConfigured}
              />
              <StatusLine label="Sheet tab" value={getGoogleSheetTab()} />
              <StatusLine
                label="Drive image folder"
                value={driveConfigured ? "Configured" : "Not set (placeholders)"}
                ok={driveConfigured}
              />
              <StatusLine label="Amazon associate tag" value={getAmazonTag() || "Missing"} ok={Boolean(getAmazonTag())} />
              <StatusLine
                label="Live sync ready"
                value={ready ? "Yes" : demoMode ? "Demo mode" : "No"}
                ok={ready}
              />
            </dl>
          </AdminCard>

          <AdminCard title="What is verified">
            <ul className="space-y-2 text-[0.74rem] leading-relaxed text-[var(--admin-muted)]">
              {[
                "Required headers and column aliases",
                "Full Amazon URLs and the Associates tag",
                "Published flag and row-level validation",
                "Slug uniqueness and duplicate detection",
                "Drive image filename matching",
                "Missing-image and invalid-row diagnostics",
                "Previous-catalogue retention on failure",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                  {item}
                </li>
              ))}
            </ul>
          </AdminCard>

          <AdminCard title="Automation">
            <p className="text-[0.74rem] leading-relaxed text-[var(--admin-muted)]">
              A scheduled Cloudflare Worker can call{" "}
              <code className="font-mono text-[0.68rem] text-[var(--admin-ink)]">
                POST /api/cron/sync
              </code>{" "}
              with the{" "}
              <code className="font-mono text-[0.68rem] text-[var(--admin-ink)]">
                Authorization: Bearer $CRON_SECRET
              </code>{" "}
              header. The endpoint runs the same engine and refuses requests
              without the secret.
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-[0.68rem] text-[var(--admin-muted)]">
              <SheetIcon className="h-3.5 w-3.5" />
              Never expose the service account JSON to the browser.
            </p>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
