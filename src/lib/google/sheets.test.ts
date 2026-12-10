import { describe, expect, it } from "vitest";
import {
  SheetFormatError,
  parseSheetValues,
} from "@/lib/google/sheets";

const HEADERS = [
  "Product Name",
  "Image Filename",
  "Category",
  "Affiliate Link",
  "Description",
  "SEO Title",
  "SEO Description",
  "Keywords",
  "Published",
  "Last Updated",
  "Brand",
  "Theme",
  "Slug",
];

function validRow(): string[] {
  return [
    "Copper Pour-Over Kettle",
    "kettle.jpg",
    "Kitchen",
    "https://www.amazon.com/dp/B000TEST01?tag=trestify-20",
    "A stovetop kettle with a balanced handle and an even, slow pour.",
    "Copper pour-over kettle for slow coffee",
    "A considered stovetop kettle for slow pour-over coffee, with a balanced handle and a warm copper finish.",
    "coffee, kettle; pour over",
    "TRUE",
    "2026-12-01",
    "Test Brand",
    "Kitchen",
    "Copper Kettle",
  ];
}

describe("parseSheetValues", () => {
  it("normalises a valid row into the sheet contract", () => {
    const result = parseSheetValues([HEADERS, validRow()]);
    expect(result.fetchedCount).toBe(1);
    expect(result.errors).toEqual([]);
    expect(result.rows).toHaveLength(1);

    const row = result.rows[0];
    expect(row.rowNumber).toBe(2);
    expect(row.input.name).toBe("Copper Pour-Over Kettle");
    expect(row.input.imageFilename).toBe("kettle.jpg");
    expect(row.input.category).toBe("Kitchen");
    expect(row.input.keywords).toEqual(["coffee", "kettle", "pour over"]);
    expect(row.input.published).toBe(true);
    expect(row.input.featured).toBe(false);
    expect(row.input.themeOverride).toBe("kitchen");
    expect(row.input.slug).toBe("copper-kettle");
    expect(row.input.lastUpdated).toBe("2026-12-01T00:00:00.000Z");
    expect(row.input.brand).toBe("Test Brand");
  });

  it("collects invalid rows without discarding valid ones", () => {
    const invalid = ["", "missing.jpg", "Kitchen", "not-an-amazon-link"];
    const result = parseSheetValues([HEADERS, validRow(), invalid]);
    expect(result.fetchedCount).toBe(2);
    expect(result.rows).toHaveLength(1);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].rowNumber).toBe(3);
    expect(result.errors[0].message.length).toBeGreaterThan(0);
  });

  it("ignores blank spacer rows", () => {
    const result = parseSheetValues([HEADERS, validRow(), ["", "", ""]]);
    expect(result.fetchedCount).toBe(1);
    expect(result.rows).toHaveLength(1);
  });

  it("rejects a sheet with missing required columns", () => {
    expect(() => parseSheetValues([["Product Name", "Category"]])).toThrow(
      SheetFormatError,
    );
    expect(() => parseSheetValues([["Product Name", "Category"]])).toThrow(
      /Missing required column/,
    );
  });

  it("rejects an empty sheet", () => {
    expect(() => parseSheetValues([])).toThrow(/empty/i);
  });
});
