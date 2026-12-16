import { afterEach, describe, expect, it, vi } from "vitest";
import { getSiteUrl, productionOrigin } from "../origin";
import { organizationJsonLd, websiteJsonLd, breadcrumbJsonLd, productJsonLd } from "./jsonld";
import { applyProductNote, getProductNote } from "../product-notes";
import { guides } from "../data/editorial";
import catalogue from "../data/catalogue.json";
import type { Product } from "@/types/product";
import { amazonDestinations } from "../marketplaces";
import robots from "@/app/robots";

afterEach(() => { vi.unstubAllEnvs(); });

describe("public SEO", () => {
  it("only publishes production URLs in schema, including when local env values leak in", () => {
    for (const value of ["", "http://localhost:3000", "https://127.0.0.1", "https://preview.vercel.app", "junk"]) {
      vi.stubEnv("NEXT_PUBLIC_SITE_URL", value);
      expect(getSiteUrl()).toBe(productionOrigin);
    }
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://store.example.com/");
    const schemas = [organizationJsonLd(), websiteJsonLd(), productJsonLd(catalogue[0] as Product),
      breadcrumbJsonLd([{ name: "Shop", path: "/products" }])];
    for (const schema of schemas) {
      expect(JSON.stringify(schema)).toContain("https://store.example.com");
      expect(JSON.stringify(schema)).not.toContain("localhost");
    }
    expect(websiteJsonLd()).not.toHaveProperty("potentialAction");
  });

  it("leaves images and noindex search open for crawling", () => {
    const rules = robots().rules;
    const first = Array.isArray(rules) ? rules[0] : rules;
    expect(first.allow).toContain("/api/images/");
    expect(first.disallow).not.toContain("/search");
  });

  it("covers all published variants with notes and a return link from a guide", () => {
    for (const item of catalogue as Product[]) {
      const product = applyProductNote(item);
      const note = getProductNote(product);
      expect(note?.faq.length).toBeGreaterThanOrEqual(2);
      expect(product.slug).toBe(item.slug);
      expect(product.imageAlt).toBeTruthy();
      expect(product.pros.length && product.cons.length).toBeTruthy();
      expect(guides.some(g => g.picks.some(pick => pick.productSlug === item.slug))).toBe(true);
      expect(getProductNote({ ...item, affiliateUrl: "https://www.amazon.com/dp/DIFFERENT" })).toBeUndefined();
    }
  });

  it("prefers verified listing photography over illustration without losing the alternate view", () => {
    const item = catalogue[0] as Product;
    const photo = "/api/images/listing-test.example1234.webp";
    const result = applyProductNote({ ...item, additionalImages: [photo] });
    expect(result.image).toBe(photo);
    expect(result.additionalImages).toEqual([item.image]);
  });

  it("builds only explicitly tagged alternatives for the same ASIN", () => {
    vi.stubEnv("AMAZON_ASSOCIATE_TAG", "sample-20");
    vi.stubEnv("AMAZON_ASSOCIATE_TAG_UK", "uk-21");
    vi.stubEnv("AMAZON_ASSOCIATE_TAG_CA", "ca-20");
    vi.stubEnv("AMAZON_ASSOCIATE_TAG_DE", "de-21");
    const link = "https://www.amazon.com/dp/B00PBX3L7K?tag=sample-20";
    expect(amazonDestinations(link).map(item => item.url)).toEqual([
      link, "https://www.amazon.co.uk/dp/B00PBX3L7K?tag=uk-21",
      "https://www.amazon.ca/dp/B00PBX3L7K?tag=ca-20",
      "https://www.amazon.de/dp/B00PBX3L7K?tag=de-21",
    ]);
    expect(amazonDestinations(link + "&tag=wrong")).toEqual([]);
    expect(amazonDestinations(link.replace("sample", "wrong"))).toEqual([]);
  });
});
