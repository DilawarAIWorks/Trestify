import { describe, expect, it } from "vitest";
import { isValidSlug, slugify, uniqueSlug } from "@/lib/slug";

describe("slugify", () => {
  it("normalises apostrophes, ampersands, and accents", () => {
    expect(slugify("Trestify's Kitchen & Home")).toBe("trestifys-kitchen-and-home");
    expect(slugify("Café Déjà Vu")).toBe("cafe-deja-vu");
    expect(slugify("  --Hello, World!--  ")).toBe("hello-world");
    expect(slugify("&")).toBe("and");
  });

  it("returns an empty string when nothing usable remains", () => {
    expect(slugify("!!!")).toBe("");
    expect(slugify("")).toBe("");
  });

  it("respects the maximum length without a trailing hyphen", () => {
    const value = slugify("A very long product name that should be shortened", 12);
    expect(value.length).toBeLessThanOrEqual(12);
    expect(value.endsWith("-")).toBe(false);
  });
});

describe("uniqueSlug", () => {
  it("keeps the first slug and appends deterministic suffixes", () => {
    const taken = new Set<string>();
    expect(uniqueSlug("Coffee Grinder", taken)).toBe("coffee-grinder");
    expect(uniqueSlug("Coffee Grinder", taken)).toBe("coffee-grinder-2");
    expect(uniqueSlug("Coffee Grinder", taken)).toBe("coffee-grinder-3");
  });

  it("skips suffixes already taken", () => {
    const taken = new Set(["lamp", "lamp-2"]);
    expect(uniqueSlug("Lamp", taken)).toBe("lamp-3");
  });

  it("falls back to a stable base for empty input", () => {
    expect(uniqueSlug("***", new Set())).toBe("item");
  });
});

describe("isValidSlug", () => {
  it("accepts lowercase hyphenated slugs", () => {
    expect(isValidSlug("kitchen-tools")).toBe(true);
    expect(isValidSlug("a1")).toBe(true);
  });

  it("rejects uppercase, leading hyphens, spaces, and oversized values", () => {
    expect(isValidSlug("Kitchen")).toBe(false);
    expect(isValidSlug("-kitchen")).toBe(false);
    expect(isValidSlug("kitchen tools")).toBe(false);
    expect(isValidSlug("a".repeat(101))).toBe(false);
  });
});
