import { describe, expect, it } from "vitest";
import {
  formatCountry,
  getCountryName,
  getDeviceType,
  getEdgeGeo,
  getReferrerDomain,
  isBotUserAgent,
} from "@/lib/analytics/geo";

describe("getEdgeGeo", () => {
  it("reads and normalises Cloudflare country headers", () => {
    const geo = getEdgeGeo(
      new Headers({
        "cf-ipcountry": "us",
        "cf-region": " New York ",
        "cf-ipcity": "New York",
      }),
    );
    expect(geo).toEqual({ country: "US", region: "New York", city: "New York" });
  });

  it("rejects placeholder and malformed country codes", () => {
    expect(getEdgeGeo(new Headers({ "cf-ipcountry": "XX" })).country).toBeNull();
    expect(getEdgeGeo(new Headers({ "cf-ipcountry": "USA" })).country).toBeNull();
    expect(getEdgeGeo(new Headers()).country).toBeNull();
  });

  it("strips control characters from edge headers", () => {
    // The WHATWG Headers constructor rejects NUL, so provide a minimal header
    // bag that mirrors the edge request and exercises our sanitiser directly.
    const headers = {
      get(name: string) {
        if (name === "cf-ipcountry") return "GB";
        if (name === "cf-ipcity") return "Lon\u0000don";
        return null;
      },
    } as unknown as Headers;
    const geo = getEdgeGeo(headers);
    expect(geo.city).toBe("London");
  });
});

describe("getDeviceType", () => {
  it("classifies tablets before mobile", () => {
    expect(
      getDeviceType(
        "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
      ),
    ).toBe("tablet");
    expect(
      getDeviceType(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
      ),
    ).toBe("mobile");
  });

  it("classifies desktop browsers and unknown agents", () => {
    expect(
      getDeviceType(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36",
      ),
    ).toBe("desktop");
    expect(getDeviceType(null)).toBe("unknown");
    expect(getDeviceType("curl/8.0")).toBe("unknown");
  });
});

describe("isBotUserAgent", () => {
  it("treats missing agents as bots", () => {
    expect(isBotUserAgent(null)).toBe(true);
  });

  it("detects common crawlers and previews", () => {
    expect(isBotUserAgent("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isBotUserAgent("facebookexternalhit/1.1")).toBe(true);
    expect(isBotUserAgent("Mozilla/5.0 HeadlessChrome/126")).toBe(true);
  });

  it("allows ordinary browsers", () => {
    expect(
      isBotUserAgent(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15",
      ),
    ).toBe(false);
  });
});

describe("referrer and country helpers", () => {
  it("extracts a hostname and strips www", () => {
    expect(getReferrerDomain("https://www.google.com/search?q=trestify")).toBe(
      "google.com",
    );
    expect(getReferrerDomain("not a url")).toBeNull();
    expect(getReferrerDomain(null)).toBeNull();
  });

  it("formats country codes without touching raw IP data", () => {
    expect(getCountryName("US")).toBe("United States");
    expect(getCountryName(null)).toBe("Unknown");
    expect(formatCountry("GB")).toContain("United Kingdom");
    expect(formatCountry(null)).toBe("Unknown");
  });
});
