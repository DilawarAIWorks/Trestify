import type { MetadataRoute } from "next";
import { getCatalogProducts, getCategorySummaries } from "@/lib/catalog";
import { slugify } from "@/lib/slug";
import { getGuides, getPosts } from "@/lib/content";
import { getSiteUrl, isDemoMode } from "@/lib/env";
import { DEMO_PRODUCTS } from "@/lib/data/demo-products";

export const dynamic = "force-dynamic";

function absolute(path: string, base: string): string {
  return new URL(path.startsWith("/") ? path : `/${path}`, base).toString();
}

function latest(values: string[]): string | undefined {
  return values.filter(value => Number.isFinite(Date.parse(value)))
    .map(value => new Date(value).toISOString()).sort().at(-1);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();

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

  const latestProductDate = latest(products.map(p => p.lastUpdated));
  const latestGuideDate = latest(guides.map(g => g.updatedAt));
  const latestPostDate = latest(posts.map(p => p.updatedAt));

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: absolute("/", base),
      lastModified: latest([latestProductDate, latestGuideDate, latestPostDate].filter((v): v is string => !!v)),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: absolute("/products", base),
      lastModified: latestProductDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  if (guides.length > 0) {
    coreRoutes.push({
      url: absolute("/best", base),
      lastModified: latestGuideDate,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  if (posts.length > 0) {
    coreRoutes.push({
      url: absolute("/blog", base),
      lastModified: latestPostDate,
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  coreRoutes.push(
    {
      url: absolute("/about", base),
      lastModified: "2026-12-16",
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: absolute("/contact", base),
      lastModified: "2026-12-16",
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: absolute("/affiliate-disclosure", base),
      lastModified: "2026-12-16",
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: absolute("/privacy-policy", base),
      lastModified: "2026-12-16",
      changeFrequency: "yearly",
      priority: 0.3,
    },
  );

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
    url: absolute(`/category/${category.slug}`, base),
    lastModified: latest(products.filter(p => slugify(p.category) === category.slug).map(p => p.lastUpdated)),
    changeFrequency: "weekly",
    priority: category.count >= 5 ? 0.8 : category.count >= 2 ? 0.6 : 0.4,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: absolute(`/products/${product.slug}`, base),
    lastModified: latest([product.lastUpdated]),
    changeFrequency: "monthly",
    priority: product.featured ? 0.8 : 0.7,
  }));

  const guideRoutes: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: absolute(`/best/${guide.slug}`, base),
    lastModified: latest([guide.updatedAt]),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absolute(`/blog/${post.slug}`, base),
    lastModified: latest([post.updatedAt]),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...coreRoutes, ...categoryRoutes, ...productRoutes, ...guideRoutes, ...postRoutes];
}
