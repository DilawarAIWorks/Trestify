import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { ProductCard } from "@/components/product/product-card";
import { GuideCard, PostCard } from "@/components/content/guide-card";
import { SectionHeader } from "@/components/ui/section-header";
import { SearchIcon } from "@/components/ui/icons";
import { getCatalogProducts } from "@/lib/catalog";
import { getGuides, getPosts } from "@/lib/content";
import { buildMetadata } from "@/lib/seo/metadata";
import { isDemoMode } from "@/lib/env";

export const metadata: Metadata = buildMetadata({
  title: "Search the Trestify Catalogue",
  description:
    "Search independently researched products, buying guides, and journal notes across the Trestify catalogue.",
  path: "/search",
  noindex: true,
});

interface SearchPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function normalise(value: string): string {
  return value.trim().toLowerCase();
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const q = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = (q ?? "").trim();
  const products = await getCatalogProducts();
  const guides = getGuides();
  const posts = getPosts();
  const needle = normalise(query);

  const productResults = needle
    ? products.filter((product) =>
        [
          product.name,
          product.brand ?? "",
          product.category,
          product.subcategory ?? "",
          product.description,
          ...product.keywords,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      )
    : [];

  const guideResults = needle
    ? guides.filter((guide) =>
        [guide.title, guide.dek, guide.category, guide.intro.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      )
    : [];

  const postResults = needle
    ? posts.filter((post) =>
        [post.title, post.dek, post.category, post.intro]
          .join(" ")
          .toLowerCase()
          .includes(needle),
      )
    : [];

  const total = productResults.length + guideResults.length + postResults.length;

  return (
    <div className="bg-bg text-ink">
      <section className="border-b border-line">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs items={[{ name: "Search", path: "/search" }]} includeJsonLd={false} />
          <div className="mt-8 max-w-2xl">
            <p className="kicker">Search</p>
            <h1 className="display-lg mt-4">Find the thing you came for.</h1>
            <form action="/search" method="get" className="mt-6 flex items-center gap-2">
              <label className="flex flex-1 items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5">
                <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
                <span className="sr-only">Search the catalogue</span>
                <input
                  type="search"
                  name="q"
                  defaultValue={query}
                  placeholder="Try “air fryer”, “linen”, or “desk lamp”"
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
                  autoFocus
                />
              </label>
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>
            {needle ? (
              <p className="mt-3 text-sm text-muted">
                {total} {total === 1 ? "result" : "results"} for{" "}
                <strong className="text-ink">“{query}”</strong>
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted">
                Search products, guides, and journal notes. Every result is part
                of the same independently maintained catalogue.
              </p>
            )}
          </div>
        </div>
      </section>

      {needle && total === 0 ? (
        <section className="section-tight">
          <div className="container-page">
            <div className="empty-state">
              <p className="font-display text-2xl text-ink">No results for “{query}”.</p>
              <p className="max-w-md">
                Try a broader term, or browse the four primary rooms below.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {["kitchen", "electronics", "home", "fitness"].map((slug) => (
                  <Link key={slug} href={`/category/${slug}`} className="chip">
                    {slug}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {productResults.length > 0 ? (
        <section className="section-tight">
          <div className="container-page">
            <SectionHeader
              kicker={`${productResults.length} products`}
              title="Matching products"
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {productResults.map((product) => (
                <ProductCard key={product.slug} product={product} demoMode={isDemoMode()} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {guideResults.length > 0 ? (
        <section className="section-tight border-t border-line">
          <div className="container-page">
            <SectionHeader
              kicker={`${guideResults.length} guides`}
              title="Matching buying guides"
            />
            <div className="grid gap-4 md:grid-cols-2">
              {guideResults.map((guide) => (
                <GuideCard
                  key={guide.slug}
                  guide={guide}
                  image={
                    products.find(
                      (product) => product.slug === guide.picks[0]?.productSlug,
                    )?.image
                  }
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {postResults.length > 0 ? (
        <section className="section-tight border-t border-line">
          <div className="container-page">
            <SectionHeader
              kicker={`${postResults.length} journal notes`}
              title="Matching journal entries"
            />
            <div className="grid gap-8 md:grid-cols-2">
              {postResults.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {!needle ? (
        <section className="section-tight">
          <div className="container-page">
            <SectionHeader kicker="Browse instead" title="Start with a room." />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {["kitchen", "electronics", "home", "fitness"].map((slug) => (
                <Link
                  key={slug}
                  href={`/category/${slug}`}
                  className="surface flex items-center justify-between p-5 transition-colors hover:border-accent"
                >
                  <span className="font-display text-lg font-semibold capitalize">{slug}</span>
                  <span className="text-xs text-muted">Explore →</span>
                </Link>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted">
              Searching for a category that does not exist yet? New Sheet-driven
              rooms appear automatically after a sync.
            </p>
          </div>
        </section>
      ) : null}
    </div>
  );
}
