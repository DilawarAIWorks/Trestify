import { describe, expect, it } from "vitest";
import {
  getAmazonTag,
  isAmazonHostname,
  isValidAmazonAffiliateUrl,
  parseAmazonAffiliateUrl,
} from "@/lib/amazon";

describe("parseAmazonAffiliateUrl", () => {
  it("accepts full Amazon storefront URLs with a tag", () => {
    const parsed = parseAmazonAffiliateUrl(
      "https://www.amazon.com/dp/B012345678?tag=example-20",
    );
    expect(parsed?.tag).toBe("example-20");
    expect(parsed?.url.hostname).toBe("www.amazon.com");
  });

  it("normalises smile and www subdomains", () => {
    expect(isAmazonHostname("smile.amazon.co.uk")).toBe(true);
    expect(isAmazonHostname("www.amazon.de")).toBe(true);
    expect(isAmazonHostname("amazon.com.au")).toBe(true);
  });

  it("rejects lookalike hosts, shorteners, and non-http protocols", () => {
    expect(parseAmazonAffiliateUrl("https://amzn.to/abc123")).toBeNull();
    expect(
      parseAmazonAffiliateUrl("https://amazon.com.evil.example/dp/X?tag=a-20"),
    ).toBeNull();
    expect(parseAmazonAffiliateUrl("javascript:alert(1)")).toBeNull();
    expect(parseAmazonAffiliateUrl("ftp://www.amazon.com/dp/X?tag=a-20")).toBeNull();
  });
});

describe("isValidAmazonAffiliateUrl", () => {
  const url = "https://www.amazon.com/dp/X?tag=example-20";

  it("requires a tag and enforces the expected tag when supplied", () => {
    expect(isValidAmazonAffiliateUrl(url)).toBe(true);
    expect(isValidAmazonAffiliateUrl(url, "example-20")).toBe(true);
    expect(isValidAmazonAffiliateUrl(url, "other-21")).toBe(false);
    expect(isValidAmazonAffiliateUrl("https://www.amazon.com/dp/X")).toBe(false);
  });

  it("rejects malformed tags", () => {
    expect(isValidAmazonAffiliateUrl("https://www.amazon.com/dp/X?tag=a")).toBe(false);
    expect(isValidAmazonAffiliateUrl("https://www.amazon.com/dp/X?tag=bad_tag")).toBe(false);
  });
});

describe("getAmazonTag", () => {
  it("returns the tag for a valid URL and null otherwise", () => {
    expect(getAmazonTag("https://www.amazon.com/dp/X?tag=example-20")).toBe(
      "example-20",
    );
    expect(getAmazonTag("https://example.com/dp/X?tag=example-20")).toBeNull();
  });
});
