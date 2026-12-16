import "server-only";
import { applyProductNote } from "@/lib/product-notes";
import { cache } from "react";
import { getStore } from "@/lib/db";
import { isDemoMode } from "@/lib/env";
import { DEMO_PRODUCTS } from "@/lib/data/demo-products";
import {
  getCategoryDefinition,
  getPrimaryCategoryDefinitions,
  getThemeIdForCategory,
} from "@/lib/themes/registry";
import { slugify } from "@/lib/slug";
import type { CategorySummary, Product, ProductCardData } from "@/types/product";

/**
 * Catalog resolution rule:
 * 1. If a synced catalog exists in D1 / the local store, it is authoritative.
 * 2. Otherwise, in DEMO_MODE, serve the clearly isolated demo fixtures.
 * 3. Otherwise, serve an empty catalog (never silently invent products).
 */
async function loadCatalog(): Promise<Product[]> {
  try {
    const store = await getStore();
    const stored = await store.listPublishedProducts();
    if (stored.length > 0) return stored;
  } catch (error) {
    if (!isDemoMode()) throw error;
    console.error("[trestify] catalog read failed; using demo fixtures", error);
  }
  return isDemoMode() ? DEMO_PRODUCTS : [];
}

export const getCatalogProducts = cache(async (): Promise<Product[]> => {
  const products = await loadCatalog();
  return products.map(applyProductNote).sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.lastUpdated.localeCompare(a.lastUpdated);
  });
});

export const getAdminProducts = cache(async (): Promise<Product[]> => {
  try {
    const store = await getStore();
    const stored = await store.listProducts();
    if (stored.length > 0) return stored;
  } catch (error) {
    console.error("[trestify] admin catalog read failed", error);
  }
  return isDemoMode() ? DEMO_PRODUCTS : [];
});

// Only serialize fields used by client-side cards and filters.
export function toProductCard(product: Product): ProductCardData {
  const { slug, name, brand, category, subcategory, description, image, imageAlt,
    imageStatus, featured, lastUpdated, keywords, marketData } = product;
  return { slug, name, brand, category, subcategory, description, image, imageAlt,
    imageStatus, featured, lastUpdated, keywords, marketData };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getCatalogProducts();
  return products.find((product) => product.slug === slug) ?? null;
}

export async function getProductSlugs(): Promise<string[]> {
  return (await getCatalogProducts()).map((product) => product.slug);
}

export async function getProductsByCategorySlug(
  categorySlug: string,
): Promise<Product[]> {
  const normalized = slugify(categorySlug);
  return (await getCatalogProducts()).filter(
    (product) => slugify(product.category) === normalized,
  );
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  return (await getCatalogProducts()).filter((product) => product.featured).slice(0, limit);
}

export async function getRelatedProducts(
  product: Product,
  limit = 3,
): Promise<Product[]> {
  const products = await getCatalogProducts();
  return products
    .filter(
      (candidate) =>
        candidate.slug !== product.slug &&
        slugify(candidate.category) === slugify(product.category),
    )
    .slice(0, limit);
}

export async function getCategorySummaries(): Promise<CategorySummary[]> {
  const products = await getCatalogProducts();
  const counts = new Map<string, number>();
  const displayNames = new Map<string, string>();

  for (const product of products) {
    const slug = slugify(product.category);
    counts.set(slug, (counts.get(slug) ?? 0) + 1);
    if (!displayNames.has(slug)) displayNames.set(slug, product.category);
  }

  const summaries: CategorySummary[] = getPrimaryCategoryDefinitions().map((category) => ({
    slug: category.slug,
    name: category.name,
    themeId: getThemeIdForCategory(category.name),
    tagline: category.tagline,
    count: counts.get(category.slug) ?? 0,
    image: category.image,
    primary: true,
  }));

  for (const [slug, count] of counts.entries()) {
    if (slug && !summaries.some((summary) => summary.slug === slug)) {
      const definition = getCategoryDefinition(slug);
      summaries.push({
        slug,
        name: displayNames.get(slug) ?? definition?.name ?? slug,
        themeId: "editorial",
        tagline: definition?.tagline ?? "A new editorial shelf.",
        count,
        image: definition?.image ?? "/demo/home-vase.svg",
        primary: false,
      });
    }
  }

  return summaries.filter(category => category.count > 0).map(category => ({
    ...category,
    image: products.find(product => slugify(product.category) === category.slug)?.image ?? category.image,
  }));
}

export async function getCatalogCategories(): Promise<string[]> {
  const products = await getCatalogProducts();
  return Array.from(new Set(products.map((product) => product.category)));
}

export async function getSearchIndex() {
  const products = await getCatalogProducts();
  return products.map((product) => ({
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    category: product.category,
    description: product.description,
    keywords: product.keywords,
    image: product.image,
    imageStatus: product.imageStatus,
    themeOverride: product.themeOverride,
  }));
}
