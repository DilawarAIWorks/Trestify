import type {
  PrimaryCategorySlug,
  ThemeDefinition,
  ThemeId,
  ThemePalette,
} from "@/types/theme";
import { PRIMARY_CATEGORY_SLUGS, THEME_IDS } from "@/types/theme";
import { slugify } from "@/lib/slug";

/**
 * Category-diverse design registry.
 *
 * Every theme is a complete CSS custom-property token set. A route wrapper
 * applies `data-theme`, so the same component tree reads as a different
 * publication per category. All normal-text/background pairs below are
 * contrast-checked to WCAG AA (4.5:1) or better.
 */

const globalPalette: ThemePalette = {
  bg: "#FAF9F6",
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  textPrimary: "#141413",
  textMuted: "#5F5C55",
  border: "#E6E2D8",
  accent: "#1D4ED8",
  accentFg: "#FFFFFF",
  accent2: "#B45309",
  accentSoft: "#EEF2FF",
};

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  global: {
    id: "global",
    label: "Trestify",
    kicker: "Independent product research",
    tagline: "Fewer, better things. Chosen with care.",
    description:
      "An editorial product discovery catalogue for kitchen, technology, home, and movement. Independently researched, never scraped, and never ranked by a hidden sponsor.",
    categorySlug: null,
    palette: globalPalette,
    fonts: {
      display: '"Cabinet Grotesk", "Helvetica Neue", Arial, sans-serif',
      body: '"Satoshi", "Helvetica Neue", Arial, sans-serif',
    },
    radiusCard: "1.25rem",
    radiusCta: "999px",
    shader: {
      variant: "mesh",
      base: "#FAF9F6",
      colors: ["#E8E0D2", "#DCE5F5", "#F1D9CF", "#E7E9DE"],
    },
    ctaLabel: "Explore the edit",
    ctaNote: "Curated in small batches, reviewed on a human timescale.",
    navDescription: "The editorial front door",
    sampleImage: "/demo/kitchen-air-fryer.svg",
  },

  kitchen: {
    id: "kitchen",
    label: "Kitchen",
    kicker: "The Warm Culinary Atelier",
    tagline: "Tools for slower, better cooking.",
    description:
      "A warm culinary edit of air fryers, blenders, coffee gear, and prep tools — chosen for how they feel in a real kitchen, not how they look in a spec sheet.",
    categorySlug: "kitchen",
    palette: {
      bg: "#FAF6F0",
      surface: "#F3ECE1",
      surfaceElevated: "#FBF6EE",
      textPrimary: "#231A15",
      textMuted: "#6B5A4E",
      border: "#E2D5C3",
      accent: "#B84A27",
      accentFg: "#FFF9F2",
      accent2: "#5A7258",
      accentSoft: "#F6E5D9",
    },
    fonts: {
      display: '"Boska", Georgia, "Times New Roman", serif',
      body: '"General Sans", "Helvetica Neue", Arial, sans-serif',
    },
    radiusCard: "0.75rem",
    radiusCta: "999px",
    shader: {
      variant: "rust",
      base: "#FAF6F0",
      colors: ["#EBCBB6", "#D99C7C", "#F3DCCB", "#B7C2A9"],
    },
    ctaLabel: "View on Amazon.",
    ctaNote: "Price and availability are always shown on Amazon, never here.",
    navDescription: "Warm culinary atelier",
    sampleImage: "/demo/kitchen-air-fryer.svg",
  },

  electronics: {
    id: "electronics",
    label: "Electronics",
    kicker: "Obsidian Precision Hardware",
    tagline: "Tech that earns its place.",
    description:
      "A precision edit of audio, smart-home, camera, and desk hardware. Cold metal, honest specifications, and no gadget theatre.",
    categorySlug: "electronics",
    palette: {
      bg: "#090B10",
      surface: "#121622",
      surfaceElevated: "#171D2C",
      textPrimary: "#F1F5F9",
      textMuted: "#94A3B8",
      border: "rgba(255,255,255,0.10)",
      accent: "#38BDF8",
      accentFg: "#04121C",
      accent2: "#6366F1",
      accentSoft: "rgba(56,189,248,0.12)",
    },
    fonts: {
      display: '"Clash Display", "Helvetica Neue", Arial, sans-serif',
      body: '"Switzer", "Helvetica Neue", Arial, sans-serif',
    },
    radiusCard: "0.9rem",
    radiusCta: "999px",
    shader: {
      variant: "cobalt",
      base: "#090B10",
      colors: ["#0C1D33", "#12395C", "#2563EB", "#38BDF8"],
    },
    ctaLabel: "View on Amazon →",
    ctaNote: "We track outbound interest; Amazon reports actual purchases.",
    navDescription: "Obsidian precision hardware",
    sampleImage: "/demo/electronics-headphones.svg",
  },

  home: {
    id: "home",
    label: "Home",
    kicker: "Nordic Architectural Calm",
    tagline: "Quiet objects for considered rooms.",
    description:
      "A calm, architectural edit of textiles, lighting, ceramics, and small furniture — pieces that make a room feel settled rather than styled.",
    categorySlug: "home",
    palette: {
      bg: "#F4F2EE",
      surface: "#FFFFFF",
      surfaceElevated: "#FBFAF7",
      textPrimary: "#1F2421",
      textMuted: "#5D665F",
      border: "#DED9D0",
      accent: "#5B6F5E",
      accentFg: "#FFFFFF",
      accent2: "#C7A98D",
      accentSoft: "#E9EEE8",
    },
    fonts: {
      display: '"Zodiak", Georgia, "Times New Roman", serif',
      body: '"Plus Jakarta Sans", "Helvetica Neue", Arial, sans-serif',
    },
    radiusCard: "0.35rem",
    radiusCta: "999px",
    shader: {
      variant: "sage",
      base: "#F4F2EE",
      colors: ["#DFE4DA", "#CBD6C7", "#E8DCCB", "#F3EFE6"],
    },
    ctaLabel: "View on Amazon →",
    ctaNote: "Every product is linked honestly. No prices are mirrored.",
    navDescription: "Nordic architectural calm",
    sampleImage: "/demo/home-throw.svg",
  },

  fitness: {
    id: "fitness",
    label: "Fitness",
    kicker: "Kinetic Performance Studio",
    tagline: "Built for the work.",
    description:
      "A high-contrast performance edit for strength, cardio, recovery, and wearables. Chosen for useful load, durable construction, and honest training value.",
    categorySlug: "fitness",
    palette: {
      bg: "#111315",
      surface: "#1B1F24",
      surfaceElevated: "#21262C",
      textPrimary: "#F8FAFC",
      textMuted: "#A6AFB8",
      border: "rgba(255,255,255,0.12)",
      accent: "#FF4D1A",
      accentFg: "#111315",
      accent2: "#B6F500",
      accentSoft: "rgba(255,77,26,0.12)",
    },
    fonts: {
      display: '"Tanker", "Arial Narrow", Arial, sans-serif',
      body: '"Supreme", "Helvetica Neue", Arial, sans-serif',
    },
    radiusCard: "0.25rem",
    radiusCta: "0.25rem",
    shader: {
      variant: "contour",
      base: "#111315",
      colors: ["#FF4D1A", "#343B42", "#4B5660", "#B6F500"],
    },
    ctaLabel: "View on Amazon →",
    ctaNote: "Outbound clicks are tracked privately. Purchases are reported by Amazon.",
    navDescription: "Kinetic performance studio",
    sampleImage: "/demo/fitness-shoes.svg",
  },

  editorial: {
    id: "editorial",
    label: "Editorial",
    kicker: "An independent discovery edit",
    tagline: "Useful things, quietly chosen.",
    description:
      "A clean editorial fallback theme for new categories added in Google Sheets. No layout changes are required: the registry resolves tokens, type, and motion automatically.",
    categorySlug: null,
    palette: {
      bg: "#F7F6F2",
      surface: "#FFFFFF",
      surfaceElevated: "#FCFBF8",
      textPrimary: "#1B1C1A",
      textMuted: "#5E625B",
      border: "#E2DFD7",
      accent: "#0F766E",
      accentFg: "#FFFFFF",
      accent2: "#A16207",
      accentSoft: "#E7F1EF",
    },
    fonts: {
      display: '"Cabinet Grotesk", "Helvetica Neue", Arial, sans-serif',
      body: '"Satoshi", "Helvetica Neue", Arial, sans-serif',
    },
    radiusCard: "1rem",
    radiusCta: "999px",
    shader: {
      variant: "mesh",
      base: "#F7F6F2",
      colors: ["#E4E7DF", "#DDE8E4", "#EEE3D3", "#E9E4DA"],
    },
    ctaLabel: "View on Amazon →",
    ctaNote: "Affiliate links are disclosed and routed through a tracked redirect.",
    navDescription: "New-category editorial fallback",
    sampleImage: "/demo/home-vase.svg",
  },
};

export interface CategoryDefinition {
  slug: string;
  name: string;
  themeId: ThemeId;
  kicker: string;
  tagline: string;
  description: string;
  heroTitle: string;
  heroAccent: string;
  intro: string;
  subcategories: string[];
  image: string;
  primary: boolean;
}

const PRIMARY_CATEGORY_CONTENT: Record<PrimaryCategorySlug, CategoryDefinition> = {
  kitchen: {
    slug: "kitchen",
    name: "Kitchen",
    themeId: "kitchen",
    kicker: "The Warm Culinary Atelier",
    tagline: "Tools for slower, better cooking.",
    description:
      "Air fryers, blenders, coffee gear, and prep tools chosen for how they feel in a working kitchen. Warm, tactile, and free of gadget theatre.",
    heroTitle: "A warmer way to cook.",
    heroAccent: "The kitchen, edited.",
    intro:
      "The best kitchen equipment disappears into the rhythm of a household. It warms up quickly, cleans up without ceremony, and makes the ordinary Tuesday dinner feel a little more deliberate. We look for that rhythm — not the loudest feature list.",
    subcategories: ["Air Fryers", "Blenders", "Coffee & Espresso", "Prep Tools", "Cookware"],
    image: "/demo/kitchen-air-fryer.svg",
    primary: true,
  },
  electronics: {
    slug: "electronics",
    name: "Electronics",
    themeId: "electronics",
    kicker: "Obsidian Precision Hardware",
    tagline: "Tech that earns its place.",
    description:
      "An exacting edit of audio, smart home, cameras, and desk hardware. We care about materials, latency, repairability, and how the object behaves on day ninety.",
    heroTitle: "Precision, not noise.",
    heroAccent: "Hardware for the long run.",
    intro:
      "Most electronics are sold on the promise of a first week. We are more interested in the third month: the hinge that still feels tight, the app that has not been abandoned, the battery that has not quietly become a subscription to anxiety. This edit favours hardware that settles in.",
    subcategories: ["Audio", "Smart Home", "Cameras", "Desk Gear"],
    image: "/demo/electronics-headphones.svg",
    primary: true,
  },
  home: {
    slug: "home",
    name: "Home",
    themeId: "home",
    kicker: "Nordic Architectural Calm",
    tagline: "Quiet objects for considered rooms.",
    description:
      "Textiles, lighting, ceramics, and small furniture for rooms that feel lived in rather than styled. Restrained materials, generous negative space, honest construction.",
    heroTitle: "Rooms that breathe.",
    heroAccent: "The quiet home edit.",
    intro:
      "A calm room is rarely the result of one dramatic purchase. It comes from a dozen small decisions: the weight of a linen throw, the temperature of a lamp, the way a side table leaves space around it. We choose objects that make those decisions easier.",
    subcategories: ["Textiles", "Lighting", "Ceramics", "Small Furniture"],
    image: "/demo/home-throw.svg",
    primary: true,
  },
  fitness: {
    slug: "fitness",
    name: "Fitness",
    themeId: "fitness",
    kicker: "Kinetic Performance Studio",
    tagline: "Built for the work.",
    description:
      "A performance edit for strength, cardio, recovery, and wearables. Useful load, durable builds, and gear that respects the difference between training and performing.",
    heroTitle: "Earn the work.",
    heroAccent: "Kit that keeps up.",
    intro:
      "Training gear should remove friction, not add another dashboard. We look for equipment that sets up fast, survives repetition, and tells you less so you can do more. The edit is small on purpose; consistency beats novelty.",
    subcategories: ["Strength", "Cardio", "Recovery", "Wearables"],
    image: "/demo/fitness-shoes.svg",
    primary: true,
  },
};

function titleCaseSlug(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function getPrimaryCategoryDefinitions(): CategoryDefinition[] {
  return PRIMARY_CATEGORY_SLUGS.map((slug) => PRIMARY_CATEGORY_CONTENT[slug]);
}

export function getCategoryDefinition(categorySlug: string): CategoryDefinition | null {
  const normalized = slugify(categorySlug);
  if (!normalized) return null;

  const curated = PRIMARY_CATEGORY_CONTENT[normalized as PrimaryCategorySlug];
  if (curated) return curated;

  // Fallback for any new Sheet-driven category.
  const name = titleCaseSlug(normalized);
  const fallback = THEMES.editorial;
  return {
    slug: normalized,
    name,
    themeId: "editorial",
    kicker: fallback.kicker,
    tagline: `An independent edit of ${name.toLowerCase()}.`,
    description: `A considered edit of ${name.toLowerCase()} products, researched and maintained by the Trestify editorial team.`,
    heroTitle: `${name}, considered.`,
    heroAccent: "A new shelf in the edit.",
    intro: `This category was added directly from the Trestify product sheet. It uses the clean editorial fallback theme automatically, so new inventory can go live without a design sprint.`,
    subcategories: [],
    image: fallback.sampleImage,
    primary: false,
  };
}

export function getTheme(themeId: ThemeId | string | undefined): ThemeDefinition {
  if (themeId && (THEME_IDS as readonly string[]).includes(themeId)) {
    return THEMES[themeId as ThemeId];
  }
  return THEMES.global;
}

export function getThemeIdForCategory(
  category: string,
  themeOverride?: string | null,
): ThemeId {
  if (themeOverride && (THEME_IDS as readonly string[]).includes(themeOverride)) {
    return themeOverride as ThemeId;
  }
  const normalized = slugify(category);
  const match = PRIMARY_CATEGORY_SLUGS.find((slug) => slug === normalized);
  return match ?? "editorial";
}

export function getThemeForCategory(category: string): ThemeDefinition {
  return getTheme(getThemeIdForCategory(category));
}

export function getPrimaryCategorySlugs(): PrimaryCategorySlug[] {
  return [...PRIMARY_CATEGORY_SLUGS];
}

export function isPrimaryCategory(slug: string): slug is PrimaryCategorySlug {
  return (PRIMARY_CATEGORY_SLUGS as readonly string[]).includes(slug);
}
