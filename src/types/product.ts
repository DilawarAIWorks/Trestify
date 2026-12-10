import type { ThemeId } from "@/types/theme";

export type ProductSource = "google" | "demo";
export type ImageStatus = "ok" | "missing" | "demo";

export interface Product {
  /** Stable id derived from the sheet row + slug. */
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  category: string;
  subcategory: string | null;
  description: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  affiliateUrl: string;
  image: string;
  imageFileId: string | null;
  additionalImages: string[];
  keyFeatures: string[];
  pros: string[];
  cons: string[];
  featured: boolean;
  published: boolean;
  themeOverride: ThemeId | null;
  imageStatus: ImageStatus;
  contentHash: string;
  lastUpdated: string;
  syncedAt: string;
  source: ProductSource;
}

export interface ProductCardData {
  slug: string;
  name: string;
  brand: string | null;
  category: string;
  subcategory: string | null;
  description: string;
  image: string;
  imageStatus: ImageStatus;
  featured: boolean;
  themeOverride: ThemeId | null;
}

export interface CategorySummary {
  slug: string;
  name: string;
  themeId: ThemeId;
  tagline: string;
  count: number;
  image: string;
  primary: boolean;
}
