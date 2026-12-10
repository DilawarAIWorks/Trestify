import { isDemoMode } from "@/lib/env";
import { DEMO_GUIDES, DEMO_POSTS } from "@/lib/data/demo-content";
import type { Guide, Post } from "@/types/content";
import { slugify } from "@/lib/slug";

/**
 * Editorial content source.
 *
 * The launch guides and journal posts are demo fixtures referencing the demo
 * catalogue. In production mode they are hidden until the owner replaces them
 * with verified editorial content (no fake products, links, or claims).
 * To go live with real guides, swap DEMO_GUIDES/DEMO_POSTS for your reviewed
 * content module and keep the same Guide/Post contracts.
 */
export function getGuides(): Guide[] {
  return isDemoMode() ? DEMO_GUIDES : [];
}

export function getPosts(): Post[] {
  return isDemoMode() ? DEMO_POSTS : [];
}

export function getGuideBySlug(slug: string): Guide | null {
  return getGuides().find((guide) => guide.slug === slug) ?? null;
}

export function getPostBySlug(slug: string): Post | null {
  return getPosts().find((post) => post.slug === slug) ?? null;
}

export function getGuidesForCategory(categorySlug: string): Guide[] {
  const normalized = slugify(categorySlug);
  return getGuides().filter((guide) => guide.categorySlug === normalized);
}

export function getGuidesForProduct(productSlug: string): Guide[] {
  return getGuides().filter((guide) =>
    guide.picks.some((pick) => pick.productSlug === productSlug),
  );
}

export function getLatestGuides(limit = 3): Guide[] {
  return [...getGuides()]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit);
}

export function getLatestPosts(limit = 3): Post[] {
  return [...getPosts()]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit);
}
