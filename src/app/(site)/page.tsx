import type { Metadata } from "next";
import Link from "next/link";
import { ShaderBackdrop } from "@/components/visual/shader-backdrop";
import { ThemePreviewCard } from "@/components/category/theme-preview-card";
import { ProductCard } from "@/components/product/product-card";
import { GuideCard, PostCard } from "@/components/content/guide-card";
import { SectionHeader } from "@/components/ui/section-header";
import { Reveal } from "@/components/ui/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { DemoCatalogNote } from "@/components/ui/disclosure";
import { ArrowRightIcon, ArrowUpRightIcon, ShieldIcon, SparkIcon } from "@/components/ui/icons";
import {
  getCatalogProducts,
  getCategorySummaries,
} from "@/lib/catalog";
import { getLatestGuides, getLatestPosts } from "@/lib/content";
import {
  getPrimaryCategoryDefinitions,
  getTheme,
} from "@/lib/themes/registry";
import { THEMES } from "@/lib/themes/registry";
import { buildMetadata } from "@/lib/seo/metadata";
import { organizationJsonLd, websiteJsonLd } from "@/lib/seo/jsonld";
import { isDemoMode } from "@/lib/env";
import { formatDate } from "@/lib/utils";
import type { Guide } from "@/types/content";
import type { Product } from "@/types/product";

export const metadata: Metadata = buildMetadata({
  title: "Trestify — Fewer, better things. Chosen with care.",
  description:
    "An independent editorial catalogue of kitchen, electronics, home, and fitness products. Human-researched picks, honest affiliate links, and buying guides with no scraped prices or paid rankings.",
  path: "/",
  keywords: [
    "product discovery",
    "buying guides",
    "kitchen gear",
    "home essentials",
    "fitness equipment",
    "independent reviews",
  ],
});

function guideImage(guide: Guide, products: Product[]): string | undefined {
  const firstSlug = guide.picks[0]?.productSlug;
  if (!firstSlug) return undefined;
  return products.find((product) => product.slug === firstSlug)?.image;
}

export default async function HomePage() {
  const [products, summaries, guides, posts] = await Promise.all([
    getCatalogProducts(),
    getCategorySummaries(),
    Promise.resolve(getLatestGuides(3)),
    Promise.resolve(getLatestPosts(3)),
  ]);

  const categories = getPrimaryCategoryDefinitions();
  const summaryBySlug = new Map(summaries.map((summary) => [summary.slug, summary]));
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const heroProduct = featured[0] ?? products[0] ?? null;
  const heroTheme = THEMES.global;
  const rail = (featured.length >= 3 ? featured : products).slice(0, 4);

  const recent = [...products]
    .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated))
    .filter((product) => !rail.some((item) => item.slug === product.slug))
    .slice(0, 8);

  return (
    <>
      <JsonLd data={organizationJsonLd()} />
      <JsonLd data={websiteJsonLd()} />

      {/* ---------------------------------------------------------------- */}
      {/* Hero                                                              */}
      {/* ---------------------------------------------------------------- */}
      <section className="hero-shell">
        <ShaderBackdrop
          variant={heroTheme.shader.variant}
          base={heroTheme.shader.base}
          colors={heroTheme.shader.colors}
        />
        <div className="container-page hero-content pb-14 pt-12 md:pb-20 md:pt-20">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <p className="kicker">Independent product research</p>
            <p className="mono-note">
              Catalogue reviewed{" "}
              {products[0] ? formatDate(products[0].syncedAt, { month: "short", day: "numeric" }) : "on a human timescale"}
            </p>
          </div>

          <div className="mt-8 grid items-end gap-10 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="rise-in">
              <h1 className="display-xl max-w-[13ch]">
                Fewer, better things.
                <span className="block text-muted">Chosen with care.</span>
              </h1>
              <p className="lede mt-6 max-w-xl">
                An editorial catalogue for the kitchen, the desk, the quiet
                corner, and the training corner. We research the object, not the
                marketing, and we never mirror Amazon prices, ratings, or
                reviews.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/products" className="btn btn-primary btn-lg">
                  Browse the edit
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link href="/best" className="btn btn-ghost btn-lg">
                  Read the buying guides
                </Link>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.72rem] text-muted">
                <li className="flex items-center gap-1.5">
                  <ShieldIcon className="h-3.5 w-3.5 text-accent" />
                  No paid rankings
                </li>
                <li className="flex items-center gap-1.5">
                  <ShieldIcon className="h-3.5 w-3.5 text-accent" />
                  No scraped prices or ratings
                </li>
                <li className="flex items-center gap-1.5">
                  <ShieldIcon className="h-3.5 w-3.5 text-accent" />
                  Human-reviewed notes
                </li>
              </ul>
              {isDemoMode() ? (
                <div className="mt-6">
                  <DemoCatalogNote />
                </div>
              ) : null}
            </div>

            {heroProduct ? (
              <div className="hero-glass relative overflow-hidden rounded-[1.4rem] p-3 shadow-[var(--shadow-card)]">
                <Link href={`/products/${heroProduct.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[1rem] bg-accent-soft">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={heroProduct.image}
                      alt={heroProduct.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute left-3 top-3 pill">Editor pick</span>
                  </div>
                  <div className="flex items-start justify-between gap-4 px-2 pb-1 pt-4">
                    <div>
                      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted">
                        {heroProduct.brand ?? "Independent find"} · {heroProduct.category}
                      </p>
                      <h2 className="mt-1 font-display text-xl font-semibold leading-tight">
                        {heroProduct.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                        {heroProduct.description}
                      </p>
                    </div>
                    <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line transition-colors group-hover:border-accent group-hover:text-accent">
                      <ArrowUpRightIcon className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Category themes                                                   */}
      {/* ---------------------------------------------------------------- */}
      <section className="section-tight section-rule">
        <div className="container-page">
          <SectionHeader
            kicker="One catalogue, four voices"
            title="Every room has its own language."
            description="The typography, colour, motion, and layout change with the category. The editorial standard does not."
            link={{ href: "/products", label: "See every product" }}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category, index) => {
              const theme = getTheme(category.themeId);
              const summary = summaryBySlug.get(category.slug);
              return (
                <Reveal key={category.slug} delay={index * 0.06}>
                  <ThemePreviewCard
                    category={category}
                    theme={theme}
                    count={summary?.count ?? 0}
                    tall
                  />
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Featured products                                                 */}
      {/* ---------------------------------------------------------------- */}
      <section className="section-tight">
        <div className="container-page">
          <SectionHeader
            kicker="The current edit"
            title="Pieces that earn their place."
            description="A small, deliberate selection. Each product has a written note, clear criteria, and a direct line to the listing on Amazon."
            link={{ href: "/products", label: "All products" }}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {rail.map((product, index) => (
              <Reveal key={product.slug} delay={index * 0.05}>
                <ProductCard product={product} demoMode={isDemoMode()} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Editorial statement                                               */}
      {/* ---------------------------------------------------------------- */}
      <section className="section-tight section-rule">
        <div className="container-page">
          <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-center">
            <div>
              <p className="kicker mb-4">How we choose</p>
              <h2 className="display-md max-w-[14ch]">
                The ranking is never for sale.
              </h2>
            </div>
            <div className="space-y-4">
              <p className="body-copy">
                Trestify exists to make one decision easier: which version of a
                thing is worth living with. We start with the ordinary questions
                — does it clean up quickly, does it survive repetition, can it be
                repaired — and we write down what we find.
              </p>
              <p className="body-copy">
                Affiliate revenue is disclosed, never hidden inside a score. We
                do not accept payment for placement, and a product cannot buy its
                way into a guide.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link href="/about" className="link-underline text-sm">
                  Our editorial standards
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link href="/affiliate-disclosure" className="link-underline text-sm">
                  How affiliate links work
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Recent products                                                   */}
      {/* ---------------------------------------------------------------- */}
      {recent.length > 0 ? (
        <section className="section-tight section-rule">
          <div className="container-page">
            <SectionHeader
              kicker="Recently reviewed"
              title="Fresh notes from the catalogue."
              link={{ href: "/products", label: "Open the full catalogue" }}
            />
            <div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {recent.map((product) => (
                <article key={product.slug} className="group">
                  <Link href={`/products/${product.slug}`} className="block">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[calc(var(--radius-card)*0.7)] border border-line bg-accent-soft">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </div>
                    <p className="mt-3 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted">
                      {product.category}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold leading-tight">
                      {product.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                      {product.description}
                    </p>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------------- */}
      {/* Buying guides                                                     */}
      {/* ---------------------------------------------------------------- */}
      {guides.length > 0 ? (
        <section className="section-tight section-rule">
          <div className="container-page">
            <SectionHeader
              kicker="Buying guides"
              title="Research you can read in one sitting."
              description="Longer, criteria-led guides that put a category in context — with picks linked to the full catalogue."
              link={{ href: "/best", label: "All guides" }}
            />
            <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
              {guides[0] ? (
                <Reveal>
                  <GuideCard
                    guide={guides[0]}
                    image={guideImage(guides[0], products)}
                    featured
                  />
                </Reveal>
              ) : null}
              <div className="grid gap-4">
                {guides.slice(1, 3).map((guide) => (
                  <Reveal key={guide.slug} delay={0.08}>
                    <GuideCard guide={guide} image={guideImage(guide, products)} compact />
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------------- */}
      {/* Journal                                                           */}
      {/* ---------------------------------------------------------------- */}
      {posts.length > 0 ? (
        <section className="section-tight section-rule">
          <div className="container-page">
            <SectionHeader
              kicker="The journal"
              title="Notes on living with less, better."
              link={{ href: "/blog", label: "Read the journal" }}
            />
            <div className="grid gap-8 md:grid-cols-3">
              {posts.map((post) => (
                <Reveal key={post.slug}>
                  <PostCard post={post} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ---------------------------------------------------------------- */}
      {/* Affiliate CTA                                                     */}
      {/* ---------------------------------------------------------------- */}
      <section className="section-tight section-rule">
        <div className="container-page">
          <div className="surface-elevated flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <div className="max-w-2xl">
              <p className="kicker mb-2">
                <SparkIcon className="h-3.5 w-3.5" />
                A standing invitation
              </p>
              <h2 className="display-md">Start with one useful thing.</h2>
              <p className="body-copy mt-2">
                Browse by room, read the note, and buy only if it fits your life.
                No countdowns, no fabricated urgency, no prices we cannot keep
                current.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/category/kitchen" className="btn btn-primary">
                Start in the kitchen
              </Link>
              <Link href="/search" className="btn btn-ghost">
                Search the catalogue
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
