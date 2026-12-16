import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEMO_PRODUCTS } from "@/lib/data/demo-products";
import { GET, HEAD } from "./route";

const { insertClicks, getProductBySlug } = vi.hoisted(() => ({
  insertClicks: vi.fn(),
  getProductBySlug: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ getStore: async () => ({ insertClicks }) }));
vi.mock("@/lib/catalog", () => ({ getProductBySlug }));

afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllEnvs();
});

describe("outbound affiliate links", () => {
  const product = DEMO_PRODUCTS[0];
  const params = Promise.resolve({ slug: product.slug });

  it("redirects to the catalogue URL and counts only GET clicks", async () => {
    getProductBySlug.mockResolvedValue(product);
    vi.stubEnv("AMAZON_ASSOCIATE_TAG", new URL(product.affiliateUrl).searchParams.get("tag")!);
    const url = `http://localhost/out/${product.slug}`;
    const headers = { cookie: "trestify_analytics=granted", "user-agent": "Mozilla/5.0", "cf-ipcountry": "PK" };
    for (const method of ["HEAD", "GET"]) {
      const handler = method === "HEAD" ? HEAD : GET;
      const response = await handler(new NextRequest(url, { method, headers }), { params });
      expect(response.status).toBe(302);
      expect(response.headers.get("location")).toBe(product.affiliateUrl);
      expect(response.headers.get("cache-control")).toContain("no-store");
    }
    expect(insertClicks).toHaveBeenCalledTimes(1);
    expect(insertClicks.mock.calls[0][0]).toMatchObject([{ slug: product.slug, country: "PK" }]);
  });

  it("only routes configured markets, without analytics before consent", async () => {
    getProductBySlug.mockResolvedValue({ ...product, affiliateUrl: "https://www.amazon.com/dp/B00PBX3L7K?tag=test-20" });
    vi.stubEnv("AMAZON_ASSOCIATE_TAG", "test-20");
    vi.stubEnv("AMAZON_ASSOCIATE_TAG_UK", "uk-21");
    const response = await GET(new NextRequest("http://localhost/out/test?market=UK"), { params });
    expect(response.headers.get("location")).toBe("https://www.amazon.co.uk/dp/B00PBX3L7K?tag=uk-21");
    expect(insertClicks).not.toHaveBeenCalled();
    const invalid = await GET(new NextRequest("http://localhost/out/test?market=other"), { params });
    expect(invalid.status).toBe(503);
    expect(invalid.headers.get("location")).toBeNull();
  });

  it("returns 404 for a missing catalogue entry without logging a click", async () => {
    getProductBySlug.mockResolvedValue(null);
    const response = await GET(new NextRequest("http://localhost/out/missing"), {
      params: Promise.resolve({ slug: "missing" }),
    });
    expect(response.status).toBe(404);
    expect(insertClicks).not.toHaveBeenCalled();
  });
});
