import { describe, expect, it } from "vitest";
import { aggregateAnalytics } from "@/lib/analytics/aggregate";
import type {
  ClickEvent,
  DateRange,
  ViewEvent,
} from "@/types/analytics";
import type { Product } from "@/types/product";

const range: DateRange = {
  preset: "custom",
  from: "2026-12-01T00:00:00.000Z",
  to: "2026-12-03T00:00:00.000Z",
  days: 2,
  label: "Dec 1 – Dec 2, 2026",
};

function product(slug: string, name: string, category: string): Product {
  return {
    id: `product-${slug}`,
    slug,
    name,
    brand: "Test Brand",
    category,
    subcategory: null,
    description: "A test product used by the aggregation unit tests.",
    seoTitle: "Test product",
    seoDescription: "A test product used by the aggregation unit tests.",
    keywords: ["test"],
    affiliateUrl: "https://www.amazon.com/dp/X?tag=test-20",
    image: "/demo/placeholder.svg",
    imageFileId: null,
    additionalImages: [],
    keyFeatures: [],
    pros: [],
    cons: [],
    featured: false,
    published: true,
    themeOverride: null,
    imageStatus: "demo",
    contentHash: "hash",
    lastUpdated: "2026-12-01T00:00:00.000Z",
    syncedAt: "2026-12-01T00:00:00.000Z",
    source: "demo",
  };
}

function view(
  id: string,
  slug: string,
  category: string,
  country: string | null,
  sessionHash: string,
): ViewEvent {
  return {
    id,
    productId: `product-${slug}`,
    slug,
    category,
    createdAt: "2026-12-01T12:00:00.000Z",
    country,
    deviceType: "desktop",
    sessionHash,
    isDemo: false,
  };
}

function click(
  id: string,
  slug: string,
  category: string,
  country: string | null,
  city: string | null,
  sessionHash: string,
  referrerDomain: string | null,
): ClickEvent {
  return {
    id,
    productId: `product-${slug}`,
    slug,
    category,
    createdAt: "2026-12-01T13:00:00.000Z",
    country,
    region: null,
    city,
    deviceType: "mobile",
    referrerDomain,
    sessionHash,
    isDemo: false,
  };
}

describe("aggregateAnalytics", () => {
  it("totals views, clicks, sessions, and daily points", () => {
    const kit = product("kettle", "Copper Kettle", "Kitchen");
    const garden = product("trowel", "Steel Trowel", "Garden");

    const summary = aggregateAnalytics({
      range,
      products: [kit, garden],
      views: [
        view("v1", "kettle", "Kitchen", "US", "session-1"),
        view("v2", "kettle", "Kitchen", "US", "session-1"),
        view("v3", "trowel", "Garden", null, "session-2"),
      ],
      clicks: [
        click("c1", "kettle", "Kitchen", "US", "New York", "session-1", "google.com"),
      ],
    });

    expect(summary.totalViews).toBe(3);
    expect(summary.totalClicks).toBe(1);
    expect(summary.ctr).toBeCloseTo(33.33, 1);
    expect(summary.uniqueSessions).toBe(2);
    expect(summary.days).toBe(2);
    expect(summary.daily).toHaveLength(2);
    expect(summary.daily[0]).toEqual({ date: "2026-12-01", views: 3, clicks: 1 });
    expect(summary.daily[1]).toEqual({ date: "2026-12-02", views: 0, clicks: 0 });
    expect(summary.isDemoData).toBe(false);
    expect(summary.hasData).toBe(true);
  });

  it("groups product, category, country, city, device, and referrer rows", () => {
    const kit = product("kettle", "Copper Kettle", "Kitchen");

    const summary = aggregateAnalytics({
      range,
      products: [kit],
      views: [
        view("v1", "kettle", "Kitchen", "US", "session-1"),
        view("v2", "kettle", "Kitchen", "US", "session-1"),
        view("v3", "unknown", "Garden", null, "session-2"),
      ],
      clicks: [
        click("c1", "kettle", "Kitchen", "US", "New York", "session-1", "google.com"),
      ],
    });

    const kettle = summary.products.find((row) => row.slug === "kettle");
    expect(kettle?.views).toBe(2);
    expect(kettle?.clicks).toBe(1);
    expect(kettle?.ctr).toBe(50);
    expect(kettle?.lowClick).toBe(false);

    const kitchen = summary.categories.find((row) => row.category === "Kitchen");
    expect(kitchen?.views).toBe(2);
    expect(kitchen?.clicks).toBe(1);
    expect(summary.categories.find((row) => row.category === "Garden")?.views).toBe(1);

    expect(summary.countries[0]).toEqual({ country: "US", views: 2, clicks: 1 });
    expect(summary.countries.some((row) => row.country === "Unknown")).toBe(true);
    expect(summary.cities[0]).toEqual({ city: "New York", country: "US", clicks: 1 });
    expect(summary.devices[0]).toEqual({ device: "mobile", clicks: 1 });
    expect(summary.referrers[0]).toEqual({ domain: "google.com", clicks: 1 });
  });

  it("flags high-view, low-click products", () => {
    const lamp = product("lamp", "Quiet Lamp", "Home");
    const views: ViewEvent[] = Array.from({ length: 25 }, (_, index) =>
      view(`v${index}`, "lamp", "Home", "US", `session-${index}`),
    );

    const summary = aggregateAnalytics({ range, products: [lamp], views, clicks: [] });
    const row = summary.products.find((item) => item.slug === "lamp");
    expect(row?.lowClick).toBe(true);
    expect(row?.ctr).toBe(0);
  });

  it("returns a complete empty summary", () => {
    const summary = aggregateAnalytics({ range, products: [], views: [], clicks: [] });
    expect(summary.totalViews).toBe(0);
    expect(summary.totalClicks).toBe(0);
    expect(summary.ctr).toBe(0);
    expect(summary.uniqueSessions).toBe(0);
    expect(summary.hasData).toBe(false);
    expect(summary.products).toEqual([]);
  });
});
