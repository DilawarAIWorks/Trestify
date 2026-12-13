import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { isValidAmazonAffiliateUrl } from "@/lib/amazon";
import catalogue from "@/lib/data/catalogue.json";
import { guides } from "@/lib/data/editorial";

describe("production catalogue", () => {
  it("ships only published, tagged products with unique paths and bundled WebP images", () => {
    expect(catalogue.length).toBeGreaterThan(0);
    expect(new Set(catalogue.map(item => item.slug)).size).toBe(catalogue.length);
    for (const item of catalogue) {
      expect(item.source).toBe("google");
      expect(item.published).toBe(true);
      expect(isValidAmazonAffiliateUrl(item.affiliateUrl, "terestifyai-20")).toBe(true);
      expect(item.image).toBe("/catalogue/" + item.slug + ".webp");
      expect(item.imageFileId).toBeNull();
      const bytes = readFileSync("public" + item.image);
      expect(bytes.toString("ascii", 8, 12)).toBe("WEBP");
    }
  });
  it("links guide picks to published products in the right category", () => {
    for (const guide of guides) {
      for (const pick of guide.picks) {
        expect(catalogue.find(item => item.slug === pick.productSlug)?.category).toBe(guide.category);
      }
    }
  });
});
