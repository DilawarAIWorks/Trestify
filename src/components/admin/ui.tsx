import Link from "next/link";
import type { DateRange } from "@/types/analytics";
import { DownloadIcon, ShieldIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow ? <p className="admin-eyebrow">{eyebrow}</p> : null}
        <h1 className="admin-title mt-1">{title}</h1>
        {description ? <p className="admin-subtitle">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

const PRESETS: { value: string; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
];

export function RangeFilter({ basePath, range }: { basePath: string; range: DateRange }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Date range">
      {PRESETS.map((preset) => (
        <Link
          key={preset.value}
          href={`${basePath}?range=${preset.value}`}
          className="admin-chip"
          data-active={range.preset === preset.value ? "true" : "false"}
        >
          {preset.label}
        </Link>
      ))}
      <span className="ml-1 text-[0.68rem] text-[var(--admin-muted)]">{range.label}</span>
    </div>
  );
}

export function ExportCsvButton({ range, category }: { range: DateRange; category?: string }) {
  const params = new URLSearchParams({
    range: range.preset,
    label: range.label,
  });
  if (range.preset === "custom") {
    params.set("from", range.from.slice(0, 10));
    params.set(
      "to",
      new Date(new Date(range.to).getTime() - 86_400_000).toISOString().slice(0, 10),
    );
  }
  if (category) params.set("category", category);
  return (
    <a
      href={`/api/admin/export?${params.toString()}`}
      className="admin-chip transition-colors hover:text-[var(--admin-ink)]"
    >
      <DownloadIcon className="h-3.5 w-3.5" />
      Export CSV
    </a>
  );
}

export function AnalyticsDisclaimer() {
  return (
    <div className="admin-banner admin-warning">
      <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
      <p>
        <strong>Click tracking, not sales reporting.</strong> These figures count
        outbound clicks to Amazon. They do not include purchases, commissions, or
        conversion rates. Amazon Associates Central remains the source of truth
        for earnings.
      </p>
    </div>
  );
}

export function AdminStat({
  label,
  value,
  note,
  accent,
}: {
  label: string;
  value: string;
  note?: string;
  accent?: boolean;
}) {
  return (
    <div className="admin-card admin-card-pad">
      <p className="admin-kpi-label">{label}</p>
      <p
        className="admin-kpi-value mt-2"
        style={accent ? { color: "var(--admin-accent)" } : undefined}
      >
        {value}
      </p>
      {note ? <p className="admin-kpi-note mt-1.5">{note}</p> : null}
    </div>
  );
}

export function AdminCard({
  title,
  action,
  children,
  className,
  padded = true,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section className={cn("admin-card", className)}>
      {title || action ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--admin-line)] px-4 py-3">
          {title ? <h2 className="admin-card-title">{title}</h2> : null}
          {action}
        </div>
      ) : null}
      <div className={padded ? "p-4" : ""}>{children}</div>
    </section>
  );
}

export function Sparkline({
  points,
  height = 96,
  accent = "var(--admin-accent)",
}: {
  points: { date: string; views: number; clicks: number }[];
  height?: number;
  accent?: string;
}) {
  if (points.length === 0) {
    return <p className="py-8 text-center text-xs text-[var(--admin-muted)]">No data in this range.</p>;
  }
  const width = 640;
  const pad = 6;
  const maxViews = Math.max(1, ...points.map((point) => point.views));
  const maxClicks = Math.max(1, ...points.map((point) => point.clicks));
  const stepX = (width - pad * 2) / Math.max(1, points.length - 1);
  const y = (value: number, max: number) =>
    height - pad - (value / max) * (height - pad * 2);

  const viewsPath = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${(pad + index * stepX).toFixed(1)},${y(point.views, maxViews).toFixed(1)}`)
    .join(" ");
  const clicksPath = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${(pad + index * stepX).toFixed(1)},${y(point.clicks, maxClicks).toFixed(1)}`)
    .join(" ");

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        style={{ height }}
        role="img"
        aria-label={`Views and clicks from ${points[0]?.date} to ${points[points.length - 1]?.date}`}
        preserveAspectRatio="none"
      >
        <path d={viewsPath} fill="none" stroke={accent} strokeWidth="2" strokeLinejoin="round" />
        <path
          d={clicksPath}
          fill="none"
          stroke="#3f6212"
          strokeWidth="1.6"
          strokeDasharray="4 4"
          strokeLinejoin="round"
          opacity="0.8"
        />
      </svg>
      <div className="mt-1 flex items-center justify-between text-[0.62rem] text-[var(--admin-muted)]">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-4 rounded-full" style={{ background: accent }} />
          Views
        </span>
        <span>{points[0]?.date}</span>
        <span>{points[points.length - 1]?.date}</span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-4 rounded-full bg-lime-800/70" />
          Clicks
        </span>
      </div>
    </div>
  );
}

export function BarList({
  rows,
  emptyLabel = "No data yet.",
}: {
  rows: { label: string; value: number; note?: string }[];
  emptyLabel?: string;
}) {
  if (rows.length === 0) {
    return <p className="py-6 text-xs text-[var(--admin-muted)]">{emptyLabel}</p>;
  }
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => (
        <li key={row.label}>
          <div className="flex items-baseline justify-between gap-3 text-[0.76rem]">
            <span className="truncate text-[var(--admin-ink)]">{row.label}</span>
            <span className="shrink-0 tabular-nums text-[var(--admin-muted)]">
              {row.note ?? row.value}
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#eae4d9]">
            <div
              className="h-full rounded-full bg-[var(--admin-accent)]/80"
              style={{ width: `${Math.max(2, (row.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
