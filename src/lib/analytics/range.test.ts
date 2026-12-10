import { describe, expect, it } from "vitest";
import { parseDateRange, previousRange } from "@/lib/analytics/range";

describe("parseDateRange", () => {
  it("defaults to the last 30 days", () => {
    const range = parseDateRange();
    expect(range.preset).toBe("30d");
    expect(range.days).toBe(30);
    expect(range.label).toBe("Last 30 days");
    expect(new Date(range.from).getUTCHours()).toBe(0);
  });

  it("supports the fixed presets", () => {
    expect(parseDateRange({ range: "today" }).days).toBe(1);
    expect(parseDateRange({ range: "7d" }).days).toBe(7);
    expect(parseDateRange({ range: "90d" }).days).toBe(90);
    expect(parseDateRange({ range: "nonsense" }).preset).toBe("30d");
  });

  it("accepts first value from array params", () => {
    expect(parseDateRange({ range: ["7d", "90d"] }).days).toBe(7);
  });

  it("parses an inclusive custom range", () => {
    const range = parseDateRange({
      range: "custom",
      from: "2026-12-01",
      to: "2026-12-03",
    });
    expect(range.preset).toBe("custom");
    expect(range.days).toBe(3);
    expect(range.from).toBe("2026-12-01T00:00:00.000Z");
    expect(range.to).toBe("2026-12-04T00:00:00.000Z");
    expect(range.label).toContain("Dec 1");
    expect(range.label).toContain("Dec 3, 2026");
  });

  it("swaps reversed custom dates", () => {
    const range = parseDateRange({
      range: "custom",
      from: "2026-12-03",
      to: "2026-12-01",
    });
    expect(range.days).toBe(3);
    expect(range.from).toBe("2026-12-01T00:00:00.000Z");
  });

  it("falls back to 30 days for invalid or oversized custom ranges", () => {
    expect(parseDateRange({ range: "custom", from: "not-a-date", to: "2026-12-03" }).preset).toBe(
      "30d",
    );
    expect(
      parseDateRange({ range: "custom", from: "2024-01-01", to: "2026-12-01" }).preset,
    ).toBe("30d");
  });
});

describe("previousRange", () => {
  it("returns the adjacent range of the same span", () => {
    const previous = previousRange({
      preset: "custom",
      from: "2026-12-01T00:00:00.000Z",
      to: "2026-12-04T00:00:00.000Z",
      days: 3,
      label: "Test",
    });
    expect(previous.from).toBe("2026-11-28T00:00:00.000Z");
    expect(previous.to).toBe("2026-12-01T00:00:00.000Z");
  });
});
