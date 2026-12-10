import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { AffiliateCTA } from "@/components/product/affiliate-cta";
import { ProductCard } from "@/components/product/product-card";
import { ShaderBackdrop } from "@/components/visual/shader-backdrop";
import { JsonLd } from "@/components/seo/json-ld";
import { ViewTracker } from "@/components/analytics/view-tracker";
import { DemoCatalogNote } from "@/components/ui/disclosure";
import { GuideCard } from "@/components/content/guide-card";
import { SectionHeader } from "@/components/ui/section-header";
import { ArrowRightIcon, CheckIcon, ShieldIcon, SparkIcon } from "@/components/ui/icons";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { getGuidesForProduct } from "@/lib/content";
import { getCategoryDefinition, getTheme } from "@/lib/themes/registry";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, productJsonLd } from "@/lib/seo/jsonld";
import { SITE_DISCLOSURE } from "@/lib/site";
import { isDemoMode } from "@/lib/env";
import { formatDate } from "@/lib/utils";
import { slugify } from "@/lib/slug";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return buildMetadata({
      title: "Product not found",
      description: "This product is no longer in the Trestify catalogue.",
      path: `/products/${slug}`,
      noindex: true,
    });
  }
  return buildMetadata({
    title: product.seoTitle || `${product.name} — Trestify`,
    description: product.seoDescription || product.description.slice(0, 155),
    path: `/products/${product.slug}`,
    keywords: product.keywords,
    type: "article",
    modifiedTime: product.lastUpdated,
    section: product.category,
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [related] = await Promise.all([
    getRelatedProducts(product, 3),
  ]);
  const guides = getGuidesForProduct(product.slug);
  const definition = getCategoryDefinition(product.category);
  const theme = getTheme(product.themeOverride ?? definition?.themeId);
  const categoryPath = `/category/${slugify(product.category)}`;
  const gallery = Array.from(new Set([product.image, ...product.additionalImages]));
  const demoMode = isDemoMode();

  return (
    <div data-theme={theme.id} className="bg-bg text-ink">
      <ViewTracker slug={product.slug} />
      <JsonLd data={productJsonLd(product)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: product.category, path: categoryPath },
          { name: product.name, path: `/products/${product.slug}` },
        ])}
      />

      <section className="hero-shell">
        <ShaderBackdrop
          variant={theme.shader.variant}
          base={theme.shader.base}
          colors={theme.shader.colors}
        />
        <div className="container-page hero-content pb-12 pt-8 md:pb-16">
          <Breadcrumbs
            items={[
              { name: product.category, path: categoryPath },
              { name: product.name, path: `/products/${product.slug}` },
            ]}
            includeJsonLd={false}
          />

          <div className="mt-7 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            {/* Gallery */}
            <div>
              <div className="hero-glass overflow-hidden rounded-[1.2rem] p-2">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[0.9rem] bg-accent-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.image}
                    alt={`${product.name}${product.brand ? ` by ${product.brand}` : ""}`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                    <span className="pill">{product.category}</span>
                    {product.featured ? (
                      <span className="pill-outline bg-surface/90 backdrop-blur">Editor pick</span>
                    ) : null}
                  </div>
                </div>
              </div>
              {gallery.length > 1 ? (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {gallery.slice(1, 5).map((image) => (
                    <div
                      key={image}
                      className="aspect-square overflow-hidden rounded-lg border border-line bg-accent-soft"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={image} alt="" className="h-full w-full object-cover" loading="lazy" />
                    </div>
                  ))}
                </div>
              ) : null}
              {demoMode ? (
                <div className="mt-3">
                  <DemoCatalogNote />
                </div>
              ) : null}
            </div>

            {/* Summary */}
            <div>
              <p className="kicker">{theme.kicker}</p>
              {product.brand ? (
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  {product.brand}
                  {product.subcategory ? ` · ${product.subcategory}` : ""}
                </p>
              ) : null}
              <h1 className="display-lg mt-2">{product.name}</h1>
              <p className="body-copy mt-4">{product.description}</p>

              {product.keyFeatures.length > 0 ? (
                <ul className="mt-6 space-y-2.5">
                  {product.keyFeatures.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-sm text-muted">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="mt-7">
                <AffiliateCTA product={product} theme={theme} />
              </div>

              <div className="mt-5 grid gap-3 border-t border-line pt-5 text-xs text-muted sm:grid-cols-2">
                <p>
                  <span className="font-semibold text-ink">Last reviewed:</span>{" "}
                  {formatDate(product.lastUpdated)}
                </p>
                <p>
                  <span className="font-semibold text-ink">Category:</span>{" "}
                  <Link href={categoryPath} className="link-accent">
                    {product.category}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial note + pros/cons ------------------------------------ */}
      <section className="section-tight border-t border-line">
        <div className="container-page grid gap-10 md:grid-cols-[1.3fr_0.7fr]">
          <div>
            <p className="kicker mb-3">The editorial note</p>
            <h2 className="display-md max-w-[20ch]">Why this piece is in the edit.</h2>
            <div className="editorial-prose mt-5">
              <p>{product.description}</p>
              <p>
                Trestify&apos;s editorial standard is deliberately plain: an
                object has to be useful in ordinary conditions, maintainable
                without specialist tools, and honest about what it is. We do not
                assign a score to that judgement, and we do not mirror Amazon
                ratings or review counts.
              </p>
              <p>
                {theme.ctaNote} The button above routes through a tracked
                outbound link so we can see which notes are useful; Amazon
                remains the authority for price, availability, and purchase.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {product.pros.length > 0 ? (
              <div className="surface p-5">
                <p className="field-label">What works</p>
                <ul className="space-y-2.5">
                  {product.pros.map((pro) => (
                    <li key={pro} className="flex items-start gap-2 text-sm text-muted">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                      {pro}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {product.cons.length > 0 ? (
              <div className="surface p-5">
                <p className="field-label">What to weigh</p>
                <ul className="space-y-2.5">
                  {product.cons.map((con) => (
                    <li key={con} className="flex items-start gap-2 text-sm text-muted">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                      {con}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div className="disclosure-inline">
              <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <strong>No commercial score.</strong> {SITE_DISCLOSURE} A
                commission never changes whether a product stays in the
                catalogue.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Guides featuring this product -------------------------------- */}
      {guides.length > 0 ? (
        <section className="section-tight border-t border-line">
          <div className="container-page">
            <SectionHeader
              kicker="In context"
              title="Read this piece inside a buying guide."
              link={{ href: "/best", label: "All guides" }}
            />
            <div className="grid gap-4 md:grid-cols-2">
              {guides.map((guide) => (
                <GuideCard key={guide.slug} guide={guide} image={product.image} compact />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Related ------------------------------------------------------ */}
      {related.length > 0 ? (
        <section className="section-tight border-t border-line">
          <div className="container-page">
            <SectionHeader
              kicker="Keep looking"
              title={`More from ${product.category}.`}
              link={{ href: categoryPath, label: `Open ${product.category}` }}
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} demoMode={demoMode} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Closing ------------------------------------------------------ */}
      <section className="section-tight border-t border-line">
        <div className="container-page">
          <div className="surface-elevated flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="kicker mb-2">
                <SparkIcon className="h-3.5 w-3.5" />
                Still comparing?
              </p>
              <h2 className="text-2xl font-semibold">Start from the criteria, not the price.</h2>
              <p className="body-copy mt-1">
                Our guides explain the trade-offs behind a category before they
                list a single product.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/best" className="btn btn-primary">
                Buying guides
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/products" className="btn btn-ghost">
                All products
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
