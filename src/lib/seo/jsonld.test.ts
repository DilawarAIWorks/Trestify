import { describe, expect, it } from "vitest";
import {
  breadcrumbJsonLd,
  productJsonLd,
} from "@/lib/seo/jsonld";
import type { Product } from "@/types/product";

const product: Product = {
  id: "product-test",
  slug: "test-product",
  name: "Test Product",
  brand: "Test Brand",
  category: "Kitchen",
  subcategory: null,
  description: "A test product description used by the JSON-LD unit tests.",
  seoTitle: "Test product",
  seoDescription: "A test product description used by the JSON-LD unit tests.",
  keywords: ["test", "product"],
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

describe("productJsonLd", () => {
  it("omits fabricated commerce fields", () => {
    const data = productJsonLd(product);
    expect(data["@type"]).toBe("WebPage");
    expect(data).not.toHaveProperty("offers");
    expect(data).not.toHaveProperty("aggregateRating");
    expect(data).not.toHaveProperty("review");
    expect(JSON.stringify(data)).not.toContain('"price"');
    expect(JSON.stringify(data)).not.toContain('"availability"');
  });

  it("includes the canonical product URL and image", () => {
    const data = productJsonLd(product);
    expect(String(data.url)).toContain("/products/test-product");
    expect(data.image).toMatch(/^https:\/\/.+\/demo\/placeholder.svg$/);
  });
});

describe("breadcrumbJsonLd", () => {
  it("numbers breadcrumb items from one", () => {
    const data = breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Kitchen", path: "/category/kitchen" },
    ]);
    const items = data.itemListElement as {
      position: number;
      name: string;
      item: string;
    }[];
    expect(items).toHaveLength(2);
    expect(items[0].position).toBe(1);
    expect(items[1].position).toBe(2);
    expect(items[1].item).toContain("/category/kitchen");
  });
});
