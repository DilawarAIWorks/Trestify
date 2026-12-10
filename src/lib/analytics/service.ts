import "server-only";
import type { AnalyticsSummary, DateRange, SyncRun } from "@/types/analytics";
import { getStore } from "@/lib/db";
import { getCatalogProducts } from "@/lib/catalog";
import { isDemoMode } from "@/lib/env";
import { aggregateAnalytics } from "@/lib/analytics/aggregate";
import { ensureDemoAnalytics } from "@/lib/analytics/demo-seed";

export async function getAnalyticsSummary(range: DateRange): Promise<AnalyticsSummary> {
  const store = await getStore();
  if (isDemoMode()) {
    try {
      await ensureDemoAnalytics(store);
    } catch (error) {
      console.error("[trestify] demo analytics seeding failed", error);
    }
  }

  const [views, clicks, products] = await Promise.all([
    store.listViews(range.from, range.to),
    store.listClicks(range.from, range.to),
    getCatalogProducts(),
  ]);

  return aggregateAnalytics({ range, views, clicks, products });
}

export async function getSyncRuns(limit = 12): Promise<SyncRun[]> {
  try {
    const store = await getStore();
    return await store.listSyncRuns(limit);
  } catch (error) {
    console.error("[trestify] sync run read failed", error);
    return [];
  }
}

export async function getEventTotals(): Promise<{ clicks: number; views: number }> {
  try {
    const store = await getStore();
    const [clicks, views] = await Promise.all([store.countClicks(), store.countViews()]);
    return { clicks, views };
  } catch {
    return { clicks: 0, views: 0 };
  }
}
