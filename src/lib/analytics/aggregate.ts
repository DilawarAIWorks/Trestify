import type {
  AnalyticsSummary,
  CategoryPerformance,
  CityPerformance,
  ClickEvent,
  CountryPerformance,
  DailyPoint,
  DateRange,
  DevicePerformance,
  ProductPerformance,
  ReferrerPerformance,
  ViewEvent,
} from "@/types/analytics";
import type { Product } from "@/types/product";
import { slugify } from "@/lib/slug";

interface AggregateInput {
  range: DateRange;
  views: ViewEvent[];
  clicks: ClickEvent[];
  products: Product[];
}

function dayKey(iso: string): string {
  return iso.slice(0, 10);
}

function makeDailySeries(range: DateRange): DailyPoint[] {
  const points: DailyPoint[] = [];
  const start = new Date(range.from);
  const end = new Date(range.to);
  const cursor = new Date(
    Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()),
  );
  let guard = 0;
  while (cursor < end && guard < 400) {
    points.push({ date: cursor.toISOString().slice(0, 10), views: 0, clicks: 0 });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    guard += 1;
  }
  return points;
}

function comparePerformance(a: ProductPerformance, b: ProductPerformance): number {
  if (b.views !== a.views) return b.views - a.views;
  return b.clicks - a.clicks;
}

export function aggregateAnalytics({
  range,
  views,
  clicks,
  products,
}: AggregateInput): AnalyticsSummary {
  const daily = makeDailySeries(range);
  const dailyMap = new Map(daily.map((point) => [point.date, point]));

  for (const event of views) {
    const point = dailyMap.get(dayKey(event.createdAt));
    if (point) point.views += 1;
  }
  for (const event of clicks) {
    const point = dailyMap.get(dayKey(event.createdAt));
    if (point) point.clicks += 1;
  }

  const productMap = new Map(products.map((product) => [product.slug, product]));
  const productStats = new Map<string, ProductPerformance>();
  for (const product of products) {
    productStats.set(product.slug, {
      slug: product.slug,
      name: product.name,
      category: product.category,
      views: 0,
      clicks: 0,
      ctr: 0,
      lowClick: false,
    });
  }

  const ensureProduct = (slug: string, category: string): ProductPerformance => {
    const existing = productStats.get(slug);
    if (existing) return existing;
    const product = productMap.get(slug);
    const created: ProductPerformance = {
      slug,
      name: product?.name ?? slug,
      category: product?.category ?? category,
      views: 0,
      clicks: 0,
      ctr: 0,
      lowClick: false,
    };
    productStats.set(slug, created);
    return created;
  };

  for (const event of views) {
    ensureProduct(event.slug, event.category).views += 1;
  }
  for (const event of clicks) {
    ensureProduct(event.slug, event.category).clicks += 1;
  }

  const productRows = Array.from(productStats.values()).map((row) => {
    const ctr = row.views > 0 ? (row.clicks / row.views) * 100 : 0;
    return {
      ...row,
      ctr,
      lowClick: row.views >= 25 && ctr < 1,
    };
  });
  productRows.sort(comparePerformance);

  const categoryStats = new Map<string, CategoryPerformance>();
  const ensureCategory = (category: string): CategoryPerformance => {
    const slug = slugify(category) || "uncategorised";
    const existing = categoryStats.get(slug);
    if (existing) return existing;
    const created: CategoryPerformance = {
      category,
      slug,
      views: 0,
      clicks: 0,
      ctr: 0,
    };
    categoryStats.set(slug, created);
    return created;
  };

  for (const event of views) {
    ensureCategory(productMap.get(event.slug)?.category ?? event.category).views += 1;
  }
  for (const event of clicks) {
    ensureCategory(productMap.get(event.slug)?.category ?? event.category).clicks += 1;
  }
  const categoryRows = Array.from(categoryStats.values()).map((row) => ({
    ...row,
    ctr: row.views > 0 ? (row.clicks / row.views) * 100 : 0,
  }));
  categoryRows.sort((a, b) => b.clicks - a.clicks || b.views - a.views);

  const countryStats = new Map<string, CountryPerformance>();
  const ensureCountry = (country: string | null): CountryPerformance => {
    const key = country || "Unknown";
    const existing = countryStats.get(key);
    if (existing) return existing;
    const created = { country: key, views: 0, clicks: 0 };
    countryStats.set(key, created);
    return created;
  };
  for (const event of views) ensureCountry(event.country).views += 1;
  for (const event of clicks) ensureCountry(event.country).clicks += 1;
  const countryRows = Array.from(countryStats.values()).sort(
    (a, b) => b.clicks - a.clicks || b.views - a.views,
  );

  const cityStats = new Map<string, CityPerformance>();
  for (const event of clicks) {
    if (!event.city) continue;
    const country = event.country || "Unknown";
    const key = `${event.city}|${country}`;
    const existing = cityStats.get(key);
    if (existing) existing.clicks += 1;
    else cityStats.set(key, { city: event.city, country, clicks: 1 });
  }
  const cityRows = Array.from(cityStats.values()).sort((a, b) => b.clicks - a.clicks);

  const deviceStats = new Map<string, number>();
  for (const event of clicks) {
    deviceStats.set(event.deviceType, (deviceStats.get(event.deviceType) || 0) + 1);
  }
  const deviceRows: DevicePerformance[] = Array.from(deviceStats.entries())
    .map(([device, count]) => ({ device, clicks: count }))
    .sort((a, b) => b.clicks - a.clicks);

  const referrerStats = new Map<string, number>();
  for (const event of clicks) {
    const key = event.referrerDomain || "Direct / none";
    referrerStats.set(key, (referrerStats.get(key) || 0) + 1);
  }
  const referrerRows: ReferrerPerformance[] = Array.from(referrerStats.entries())
    .map(([domain, count]) => ({ domain, clicks: count }))
    .sort((a, b) => b.clicks - a.clicks);

  const sessions = new Set<string>();
  for (const event of views) if (event.sessionHash) sessions.add(event.sessionHash);
  for (const event of clicks) if (event.sessionHash) sessions.add(event.sessionHash);

  const totalViews = views.length;
  const totalClicks = clicks.length;
  const isDemoData = views.some((event) => event.isDemo) || clicks.some((event) => event.isDemo);

  return {
    from: range.from,
    to: range.to,
    days: range.days,
    label: range.label,
    totalViews,
    totalClicks,
    ctr: totalViews > 0 ? (totalClicks / totalViews) * 100 : 0,
    uniqueSessions: sessions.size,
    daily,
    products: productRows,
    categories: categoryRows,
    countries: countryRows,
    cities: cityRows,
    devices: deviceRows,
    referrers: referrerRows,
    isDemoData,
    hasData: totalViews + totalClicks > 0,
  };
}
