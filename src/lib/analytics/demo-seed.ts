import type { ClickEvent, DeviceType, ViewEvent } from "@/types/analytics";
import type { StoreAdapter } from "@/lib/db/types";
import { DEMO_PRODUCTS } from "@/lib/data/demo-products";
import { isDemoMode } from "@/lib/env";

/**
 * Seeds clearly-marked demo events the first time the admin console opens in
 * DEMO_MODE. Live mode never calls this. Every event carries isDemo = true so
 * the dashboard can label the data unambiguously.
 */

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COUNTRIES: { code: string; weight: number; cities: string[] }[] = [
  { code: "US", weight: 40, cities: ["New York", "Los Angeles", "Chicago", "Austin"] },
  { code: "GB", weight: 12, cities: ["London", "Manchester", "Edinburgh"] },
  { code: "CA", weight: 10, cities: ["Toronto", "Vancouver"] },
  { code: "AU", weight: 8, cities: ["Sydney", "Melbourne"] },
  { code: "DE", weight: 8, cities: ["Berlin", "Munich"] },
  { code: "IN", weight: 6, cities: ["Bengaluru", "Mumbai"] },
  { code: "FR", weight: 4, cities: ["Paris", "Lyon"] },
  { code: "NL", weight: 3, cities: ["Amsterdam"] },
  { code: "SE", weight: 3, cities: ["Stockholm"] },
  { code: "BR", weight: 2, cities: ["São Paulo"] },
  { code: "—", weight: 4, cities: [] },
];

const DEVICES: { type: DeviceType; weight: number }[] = [
  { type: "mobile", weight: 58 },
  { type: "desktop", weight: 34 },
  { type: "tablet", weight: 8 },
];

const REFERRERS: { domain: string | null; weight: number }[] = [
  { domain: "google.com", weight: 42 },
  { domain: null, weight: 28 },
  { domain: "pinterest.com", weight: 10 },
  { domain: "instagram.com", weight: 8 },
  { domain: "reddit.com", weight: 6 },
  { domain: "bing.com", weight: 6 },
];

function pick<T extends { weight: number }>(items: T[], random: () => number): T {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let ticket = random() * total;
  for (const item of items) {
    ticket -= item.weight;
    if (ticket <= 0) return item;
  }
  return items[items.length - 1];
}

function sessionFor(dayOffset: number, index: number): string {
  return `demo-session-${dayOffset}-${Math.floor(index / 4) % 14}`;
}

export async function ensureDemoAnalytics(store: StoreAdapter): Promise<boolean> {
  if (!isDemoMode()) return false;

  const [existingClicks, existingViews] = await Promise.all([
    store.countClicks(),
    store.countViews(),
  ]);
  if (existingClicks > 0 || existingViews > 0) return false;
  if (DEMO_PRODUCTS.length === 0) return false;

  const random = mulberry32(20261210);
  const weightedProducts = DEMO_PRODUCTS.map((product, index) => ({
    product,
    weight: product.featured ? 4 : index % 3 === 0 ? 2 : 1,
  }));

  const views: ViewEvent[] = [];
  const clicks: ClickEvent[] = [];
  const now = Date.now();

  for (let dayOffset = 29; dayOffset >= 0; dayOffset -= 1) {
    const dayStart = new Date();
    dayStart.setUTCHours(0, 0, 0, 0);
    const startMs = dayStart.getTime() - dayOffset * 86_400_000;
    const maxSpan = dayOffset === 0 ? Math.max(60_000, now - startMs) : 86_400_000;

    const viewCount = 34 + Math.floor(random() * 26);
    const clickCount = 6 + Math.floor(random() * 8);

    for (let index = 0; index < viewCount; index += 1) {
      const selected = pick(weightedProducts, random);
      const country = pick(COUNTRIES, random);
      const device = pick(DEVICES, random);
      const createdAt = new Date(startMs + Math.floor(random() * maxSpan)).toISOString();
      views.push({
        id: `demo-view-${dayOffset}-${index}`,
        productId: selected.product.id,
        slug: selected.product.slug,
        category: selected.product.category,
        createdAt,
        country: country.code === "—" ? null : country.code,
        deviceType: device.type,
        sessionHash: sessionFor(dayOffset, index),
        isDemo: true,
      });
    }

    for (let index = 0; index < clickCount; index += 1) {
      const selected = pick(weightedProducts, random);
      const country = pick(COUNTRIES, random);
      const device = pick(DEVICES, random);
      const referrer = pick(REFERRERS, random);
      const createdAt = new Date(startMs + Math.floor(random() * maxSpan)).toISOString();
      clicks.push({
        id: `demo-click-${dayOffset}-${index}`,
        productId: selected.product.id,
        slug: selected.product.slug,
        category: selected.product.category,
        createdAt,
        country: country.code === "—" ? null : country.code,
        region: null,
        city:
          country.cities.length > 0
            ? country.cities[Math.floor(random() * country.cities.length)]
            : null,
        deviceType: device.type,
        referrerDomain: referrer.domain,
        sessionHash: sessionFor(dayOffset, index),
        isDemo: true,
      });
    }
  }

  await store.insertViews(views);
  await store.insertClicks(clicks);
  return true;
}
