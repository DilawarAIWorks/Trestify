export const THEME_IDS = [
  "global",
  "kitchen",
  "electronics",
  "home",
  "fitness",
  "editorial",
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export const PRIMARY_CATEGORY_SLUGS = [
  "kitchen",
  "electronics",
  "home",
  "fitness",
] as const;

export type PrimaryCategorySlug = (typeof PRIMARY_CATEGORY_SLUGS)[number];

export type ShaderVariant = "mesh" | "rust" | "cobalt" | "sage" | "contour" | "none";

export interface ThemePalette {
  bg: string;
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textMuted: string;
  border: string;
  accent: string;
  accentFg: string;
  accent2: string;
  accentSoft: string;
}

export interface ShaderConfig {
  variant: ShaderVariant;
  base: string;
  colors: string[];
}

export interface ThemeDefinition {
  id: ThemeId;
  label: string;
  kicker: string;
  tagline: string;
  description: string;
  categorySlug: PrimaryCategorySlug | null;
  palette: ThemePalette;
  fonts: { display: string; body: string };
  radiusCard: string;
  radiusCta: string;
  shader: ShaderConfig;
  ctaLabel: string;
  ctaNote: string;
  navDescription: string;
  sampleImage: string;
}
