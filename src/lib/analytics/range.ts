import type { DatePreset, DateRange } from "@/types/analytics";
import { formatDate } from "@/lib/utils";

const DAY_MS = 86_400_000;

function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function paramValue(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function parseIsoDay(value: string | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function presetRange(preset: DatePreset, days: number): DateRange {
  const now = new Date();
  const start = new Date(startOfUtcDay(now).getTime() - (days - 1) * DAY_MS);
  const endExclusive = new Date(now.getTime() + 1000);
  const label =
    preset === "today"
      ? "Today"
      : preset === "7d"
        ? "Last 7 days"
        : preset === "30d"
          ? "Last 30 days"
          : "Last 90 days";
  return {
    preset,
    from: start.toISOString(),
    to: endExclusive.toISOString(),
    days,
    label,
  };
}

/** Parses admin dashboard range params into an inclusive UTC day range. */
export function parseDateRange(
  searchParams: Record<string, string | string[] | undefined> = {},
): DateRange {
  const rawPreset = paramValue(searchParams.range);
  const preset: DatePreset =
    rawPreset === "today" ||
    rawPreset === "7d" ||
    rawPreset === "30d" ||
    rawPreset === "90d" ||
    rawPreset === "custom"
      ? rawPreset
      : "30d";

  if (preset === "custom") {
    const fromDay = parseIsoDay(paramValue(searchParams.from));
    const toDay = parseIsoDay(paramValue(searchParams.to));
    if (fromDay && toDay) {
      const min = fromDay <= toDay ? fromDay : toDay;
      const max = fromDay <= toDay ? toDay : fromDay;
      const toExclusive = new Date(max.getTime() + DAY_MS);
      const days = Math.max(1, Math.round((toExclusive.getTime() - min.getTime()) / DAY_MS));
      if (days <= 366) {
        return {
          preset: "custom",
          from: min.toISOString(),
          to: toExclusive.toISOString(),
          days,
          label: `${formatDate(min, { month: "short", day: "numeric" })} – ${formatDate(max, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}`,
        };
      }
    }
    // Invalid or oversized custom range falls back to 30 days.
    return presetRange("30d", 30);
  }

  const days = preset === "today" ? 1 : preset === "7d" ? 7 : preset === "90d" ? 90 : 30;
  return presetRange(preset, days);
}

/** Builds the previous adjacent range for comparison labels. */
export function previousRange(range: DateRange): { from: string; to: string } {
  const from = new Date(range.from);
  const to = new Date(range.to);
  const span = to.getTime() - from.getTime();
  return {
    from: new Date(from.getTime() - span).toISOString(),
    to: from.toISOString(),
  };
}
