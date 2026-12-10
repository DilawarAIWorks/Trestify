import Link from "next/link";
import type { Metadata } from "next";
import { AdminCard, AdminPageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";
import {
  ArrowUpRightIcon,
  CheckIcon,
  CloseIcon,
  DownloadIcon,
  LockIcon,
  ShieldIcon,
} from "@/components/ui/icons";
import { getStoredSettings } from "@/lib/settings";
import {
  getGoogleDriveImagesFolderId,
  getGoogleSheetId,
  getSiteUrl,
  isDemoMode,
  isGoogleConfigured,
} from "@/lib/env";

export const metadata: Metadata = { title: "Settings" };

function ConfigLine({
  label,
  value,
  ok,
  note,
}: {
  label: string;
  value: string;
  ok?: boolean;
  note?: string;
}) {
  return (
    <div className="border-b border-[var(--admin-line)] py-2.5 last:border-0">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.74rem] text-[var(--admin-muted)]">{label}</p>
        <p className="flex items-center gap-1.5 text-right text-[0.72rem] font-medium text-[var(--admin-ink)]">
          {ok === true ? <CheckIcon className="h-3.5 w-3.5 text-emerald-700" /> : null}
          {ok === false ? <CloseIcon className="h-3.5 w-3.5 text-[var(--admin-accent)]" /> : null}
          {value}
        </p>
      </div>
      {note ? <p className="mt-1 text-[0.65rem] leading-relaxed text-[var(--admin-muted)]">{note}</p> : null}
    </div>
  );
}

export default async function AdminSettingsPage() {
  const settings = await getStoredSettings();
  const demoMode = isDemoMode();
  const googleConfigured = isGoogleConfigured();
  const sheetConfigured = Boolean(getGoogleSheetId());
  const driveConfigured = Boolean(getGoogleDriveImagesFolderId());
  const siteUrl = getSiteUrl();
  const sessionSecretConfigured = Boolean(
    process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.length >= 32,
  );
  const cronSecretConfigured = Boolean(process.env.CRON_SECRET);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Governance"
        title="Settings"
        description="Owner-managed identity, analytics consent, retention, and promotional properties. Deployment secrets remain in environment variables and are never rendered."
      />

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <SettingsForm initialSettings={settings} demoMode={demoMode} />

        <div className="space-y-4">
          <AdminCard title="Deployment configuration">
            <ConfigLine
              label="Site URL"
              value={siteUrl}
              ok={!siteUrl.includes("localhost")}
              note={
                siteUrl.includes("localhost")
                  ? "Replace with the production domain before submitting the sitemap or registering promotional properties."
                  : "Used for canonical URLs, Open Graph, sitemap, and JSON-LD."
              }
            />
            <ConfigLine
              label="Demo mode"
              value={demoMode ? "On" : "Off"}
              ok={!demoMode}
              note={
                demoMode
                  ? "Fixtures, demo analytics, and the demo password hint are active."
                  : "Live data only. Fixtures and seeded analytics are disabled."
              }
            />
            <ConfigLine
              label="Google service account"
              value={googleConfigured ? "Configured" : "Missing"}
              ok={googleConfigured}
            />
            <ConfigLine
              label="Sheet ID"
              value={getGoogleSheetId() || "Missing"}
              ok={sheetConfigured}
            />
            <ConfigLine
              label="Drive images folder"
              value={driveConfigured ? "Configured" : "Not set"}
              ok={driveConfigured}
            />
            <ConfigLine
              label="Admin session secret"
              value={sessionSecretConfigured ? "Configured" : "Missing"}
              ok={sessionSecretConfigured}
              note={
                sessionSecretConfigured
                  ? undefined
                  : "Set ADMIN_SESSION_SECRET to 32+ random characters before deploying."
              }
            />
            <ConfigLine
              label="Cron secret"
              value={cronSecretConfigured ? "Configured" : "Missing"}
              ok={cronSecretConfigured}
              note={
                cronSecretConfigured
                  ? "The cron Worker can call POST /api/cron/sync with this bearer token."
                  : "Scheduled sync stays disabled until CRON_SECRET is set."
              }
            />
          </AdminCard>

          <AdminCard title="Data exports">
            <p className="text-[0.74rem] leading-relaxed text-[var(--admin-muted)]">
              CSV exports are generated from the same aggregated figures shown in
              the console. Outbound clicks are labelled as clicks, never sales.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              <Link href="/api/admin/export?range=30d" className="admin-chip justify-between">
                <span className="flex items-center gap-1.5">
                  <DownloadIcon className="h-3.5 w-3.5" />
                  Product report (30d)
                </span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </Link>
              <Link
                href="/api/admin/export?range=30d&dataset=clicks"
                className="admin-chip justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <DownloadIcon className="h-3.5 w-3.5" />
                  Raw click events (30d)
                </span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </Link>
              <Link
                href="/api/admin/export?range=30d&dataset=countries"
                className="admin-chip justify-between"
              >
                <span className="flex items-center gap-1.5">
                  <DownloadIcon className="h-3.5 w-3.5" />
                  Country report (30d)
                </span>
                <ArrowUpRightIcon className="h-3 w-3" />
              </Link>
            </div>
          </AdminCard>

          <AdminCard title="Security notes">
            <ul className="space-y-2.5 text-[0.72rem] leading-relaxed text-[var(--admin-muted)]">
              <li className="flex items-start gap-2">
                <LockIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Admin sessions are signed HTTP-only cookies with an eight-hour
                lifetime. No reader accounts exist.
              </li>
              <li className="flex items-start gap-2">
                <ShieldIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Login attempts are rate-limited. Admin and API routes are
                noindex and blocked by middleware.
              </li>
              <li className="flex items-start gap-2">
                <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                The Google service account key belongs in a Cloudflare secret, not
                in any settings field or client bundle.
              </li>
            </ul>
          </AdminCard>

          <AdminCard title="Operational links">
            <div className="flex flex-col gap-2 text-[0.72rem]">
              <Link href="/admin/sync" className="link-accent">
                Sheet sync diagnostics
              </Link>
              <Link href="/admin/compliance" className="link-accent">
                Amazon compliance checklist
              </Link>
              <Link href="/admin/seo" className="link-accent">
                SEO audit
              </Link>
              <Link href="/admin/login" className="link-accent">
                Sign-in page
              </Link>
            </div>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
