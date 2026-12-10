import { describe, expect, it } from "vitest";
import {
  THEMES,
  getCategoryDefinition,
  getPrimaryCategorySlugs,
  getTheme,
  getThemeIdForCategory,
} from "@/lib/themes/registry";
import { PRIMARY_CATEGORY_SLUGS, THEME_IDS } from "@/types/theme";

describe("theme registry", () => {
  it("defines a complete token set for every theme", () => {
    for (const id of THEME_IDS) {
      const theme = THEMES[id];
      expect(theme, `missing theme ${id}`).toBeDefined();
      expect(theme.id).toBe(id);
      expect(theme.palette.textPrimary).toMatch(/^#[0-9a-f]{6}$/i);
      expect(theme.palette.bg).toMatch(/^#[0-9a-f]{6}$/i);
      expect(theme.palette.accent).toMatch(/^#[0-9a-f]{6}$/i);
      expect(theme.fonts.display.length).toBeGreaterThan(0);
      expect(theme.fonts.body.length).toBeGreaterThan(0);
    }
  });

  it("maps curated categories to their themed identity", () => {
    expect(getThemeIdForCategory("Kitchen")).toBe("kitchen");
    expect(getThemeIdForCategory("electronics")).toBe("electronics");
    expect(getThemeIdForCategory("Home")).toBe("home");
    expect(getThemeIdForCategory("Fitness")).toBe("fitness");
  });

  it("falls back to the editorial theme for extensible categories", () => {
    expect(getThemeIdForCategory("Garden Tools")).toBe("editorial");
    expect(getThemeIdForCategory("Garden Tools", "fitness")).toBe("fitness");
    expect(getThemeIdForCategory("Garden Tools", "not-a-theme")).toBe("editorial");
  });

  it("falls back to the global theme for unknown theme ids", () => {
    expect(getTheme("not-a-theme").id).toBe("global");
    expect(getTheme(undefined).id).toBe("global");
    expect(getTheme("kitchen").id).toBe("kitchen");
  });

  it("provides the four primary category definitions", () => {
    expect(getPrimaryCategorySlugs()).toEqual([...PRIMARY_CATEGORY_SLUGS]);
    expect(getPrimaryCategorySlugs()).toHaveLength(4);
  });

  it("builds a sheet-driven fallback category definition", () => {
    const definition = getCategoryDefinition("Garden Tools");
    expect(definition).not.toBeNull();
    expect(definition?.slug).toBe("garden-tools");
    expect(definition?.name).toBe("Garden Tools");
    expect(definition?.themeId).toBe("editorial");
    expect(definition?.primary).toBe(false);
    expect(getCategoryDefinition("")).toBeNull();
  });
});
