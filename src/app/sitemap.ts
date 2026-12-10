import type { MetadataRoute } from "next";
import { getCatalogProducts, getCategorySummaries } from "@/lib/catalog";
import { getGuides, getPosts } from "@/lib/content";
import { getSiteUrl, isDemoMode } from "@/lib/env";
import { DEMO_PRODUCTS } from "@/lib/data/demo-products";

export const dynamic = "force-dynamic";

function absolute(path: string, base: string): string {
  return new URL(path.startsWith("/") ? path : `/${path}`, base).toString();
}

function safeDate(value: string | undefined | null, fallback: Date): Date {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? fallback : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const now = new Date();

  let products = [] as Awaited<ReturnType<typeof getCatalogProducts>>;
  let categories = [] as Awaited<ReturnType<typeof getCategorySummaries>>;
  try {
    [products, categories] = await Promise.all([getCatalogProducts(), getCategorySummaries()]);
  } catch (error) {
    console.error("[trestify] sitemap catalogue read failed", error);
    // Build a valid sitemap from stable routes instead of failing the route.
    products = isDemoMode() ? DEMO_PRODUCTS : [];
    categories = [];
  }

  const guides = getGuides();
  const posts = getPosts();

  const latestProductDate = products
    .map((product) => safeDate(product.lastUpdated, now))
    .sort((a, b) => a.getTime() - b.getTime())
    .at(-1);
  const latestGuideDate = guides
    .map((guide) => safeDate(guide.updatedAt, now))
    .sort((a, b) => a.getTime() - b.getTime())
    .at(-1);
  const latestPostDate = posts
    .map((post) => safeDate(post.updatedAt, now))
    .sort((a, b) => a.getTime() - b.getTime())
    .at(-1);

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: absolute("/", base),
      lastModified: latestProductDate ?? now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absolute("/products", base),
      lastModified: latestProductDate ?? now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  if (guides.length > 0) {
    coreRoutes.push({
      url: absolute("/best", base),
      lastModified: latestGuideDate ?? now,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  if (posts.length > 0) {
    coreRoutes.push({
      url: absolute("/blog", base),
      lastModified: latestPostDate ?? now,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  coreRoutes.push(
    {
      url: absolute("/about", base),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: absolute("/contact", base),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: absolute("/affiliate-disclosure", base),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: absolute("/privacy-policy", base),
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  );

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
    url: absolute(`/category/${category.slug}`, base),
    lastModified: latestProductDate ?? now,
    changeFrequency: "weekly",
    priority: category.primary ? 0.8 : 0.6,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: absolute(`/products/${product.slug}`, base),
    lastModified: safeDate(product.lastUpdated, now),
    changeFrequency: "monthly",
    priority: product.featured ? 0.8 : 0.7,
  }));

  const guideRoutes: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: absolute(`/best/${guide.slug}`, base),
    lastModified: safeDate(guide.updatedAt, now),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absolute(`/blog/${post.slug}`, base),
    lastModified: safeDate(post.updatedAt, now),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...coreRoutes, ...categoryRoutes, ...productRoutes, ...guideRoutes, ...postRoutes];
}
