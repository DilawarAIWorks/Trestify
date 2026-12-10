import "server-only";
import type { Ga4Overview } from "@/types/analytics";
import { getGoogleAccessToken } from "@/lib/google/auth";
import { getGa4PropertyId, isGoogleConfigured } from "@/lib/env";

interface Ga4Response {
  rows?: {
    dimensionValues?: { value: string }[];
    metricValues?: { value: string }[];
  }[];
}

function metric(row: { metricValues?: { value: string }[] }, index = 0): number {
  return Number(row.metricValues?.[index]?.value ?? 0) || 0;
}

function dimension(row: { dimensionValues?: { value: string }[] }, index = 0): string {
  return row.dimensionValues?.[index]?.value ?? "";
}

/**
 * Optional GA4 Data API reader. Uses the same server-side service account as
 * the Sheets sync, provided the account has been granted Viewer access to the
 * GA4 property. No GA4 API call is made when the property is not configured.
 */
export async function getGa4Overview(days = 30): Promise<Ga4Overview> {
  const propertyId = getGa4PropertyId();
  if (!propertyId || !isGoogleConfigured()) {
    return { configured: false };
  }

  try {
    const accessToken = await getGoogleAccessToken([
      "https://www.googleapis.com/auth/analytics.readonly",
    ]);
    const endpoint = `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(propertyId)}:runReport`;
    const dateRanges = [{ startDate: `${days}daysAgo`, endDate: "today" }];

    const runReport = async (body: Record<string, unknown>): Promise<Ga4Response> => {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ dateRanges, ...body }),
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`GA4 report failed (${response.status})`);
      }
      return (await response.json()) as Ga4Response;
    };

    const [totals, sources, devices, pages] = await Promise.all([
      runReport({
        metrics: [
          { name: "activeUsers" },
          { name: "sessions" },
          { name: "screenPageViews" },
          { name: "newUsers" },
        ],
      }),
      runReport({
        dimensions: [{ name: "sessionSource" }],
        metrics: [{ name: "sessions" }],
        limit: 6,
      }),
      runReport({
        dimensions: [{ name: "deviceCategory" }],
        metrics: [{ name: "activeUsers" }],
        limit: 5,
      }),
      runReport({
        dimensions: [{ name: "landingPage" }],
        metrics: [{ name: "screenPageViews" }],
        limit: 6,
      }),
    ]);

    const totalRow = totals.rows?.[0];
    return {
      configured: true,
      totals: {
        activeUsers: totalRow ? metric(totalRow, 0) : 0,
        sessions: totalRow ? metric(totalRow, 1) : 0,
        screenPageViews: totalRow ? metric(totalRow, 2) : 0,
        newUsers: totalRow ? metric(totalRow, 3) : 0,
      },
      sources: (sources.rows ?? []).map((row) => ({
        source: dimension(row) || "(not set)",
        sessions: metric(row),
      })),
      devices: (devices.rows ?? []).map((row) => ({
        device: dimension(row) || "unknown",
        activeUsers: metric(row),
      })),
      landingPages: (pages.rows ?? []).map((row) => ({
        page: dimension(row) || "/",
        views: metric(row),
      })),
    };
  } catch (error) {
    return {
      configured: true,
      error: error instanceof Error ? error.message : "GA4 report failed",
    };
  }
}
