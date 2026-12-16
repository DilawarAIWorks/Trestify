import type { Metadata } from "next";
import Link from "next/link";
import { ProductImage } from "@/components/product/product-image";
import MissingPage from "../../not-found";
import { ShaderBackdrop } from "@/components/visual/shader-backdrop";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { CategoryGrid } from "@/components/category/category-grid";
import { GuideCard } from "@/components/content/guide-card";
import { SectionHeader } from "@/components/ui/section-header";
import { Reveal } from "@/components/ui/reveal";
import { JsonLd } from "@/components/seo/json-ld";
import { DemoCatalogNote, AffiliateDisclosure } from "@/components/ui/disclosure";
import { ArrowRightIcon, SparkIcon } from "@/components/ui/icons";
import { getProductsByCategorySlug, toProductCard } from "@/lib/catalog";
import { getGuidesForCategory } from "@/lib/content";
import { getCategoryDefinition, getTheme } from "@/lib/themes/registry";
import { buildMetadata } from "@/lib/seo/metadata";
import { breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo/jsonld";
import { isDemoMode } from "@/lib/env";
import { formatDate } from "@/lib/utils";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

// Generate each public path on first request, then use the layout's ISR interval.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const definition = getCategoryDefinition(slug);
  if (!definition || !(await getProductsByCategorySlug(slug)).length) {
    return buildMetadata({
      title: "Category not found",
      description: "This category does not exist in the Trestify catalogue.",
      path: `/category/${slug}`,
      noindex: true,
    });
  }
  return buildMetadata({
    title: `${definition.name} — ${definition.tagline}`,
    description: definition.description,
    path: `/category/${definition.slug}`,
    keywords: [
      definition.name.toLowerCase(),
      `${definition.name.toLowerCase()} buying guide`,
    ],
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const definition = getCategoryDefinition(slug);
  if (!definition) return <MissingPage />;

  const [products, guides] = await Promise.all([
    getProductsByCategorySlug(definition.slug),
    Promise.resolve(getGuidesForCategory(definition.slug)),
  ]);

  if (!products.length) return <MissingPage />;
  const theme = getTheme(definition.themeId);
  const featured = products.filter((product) => product.featured).slice(0, 3);
  const subcategories = Array.from(
    new Set([
      ...products
        .map((product) => product.subcategory)
        .filter((value): value is string => Boolean(value)),
    ]),
  );
  const latestUpdate = products
    .map((product) => product.lastUpdated)
    .sort()
    .at(-1);
  const firstGuideImage = guides[0]
    ? products.find((product) => product.slug === guides[0].picks[0]?.productSlug)?.image
    : undefined;

  return (
    <div data-theme={theme.id} className="bg-bg text-ink">
      <JsonLd data={itemListJsonLd(products)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: definition.name, path: `/category/${definition.slug}` },
        ])}
      />

      {/* Hero ----------------------------------------------------------- */}
      <section className="hero-shell border-b border-line">
        <ShaderBackdrop
          variant={theme.shader.variant}
          base={theme.shader.base}
          colors={theme.shader.colors}
        />
        <div className="container-page hero-content py-10 md:py-16">
          <Breadcrumbs
            items={[{ name: definition.name, path: `/category/${definition.slug}` }]}
            includeJsonLd={false}
          />
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <div className="rise-in">
              <p className="kicker">{definition.kicker}</p>
              <h1 className="display-xl mt-4 max-w-[15ch]">
                {definition.heroTitle}
                <span className="block text-muted">{definition.heroAccent}</span>
              </h1>
              <p className="lede mt-5">{definition.description}</p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href="#catalogue" className="btn btn-primary btn-lg">
                  Browse {products.length} {products.length === 1 ? "piece" : "pieces"}
                  <ArrowRightIcon className="h-4 w-4" />
                </a>
                {guides.length > 0 ? (
                  <a href="#guides" className="btn btn-ghost btn-lg">
                    Read the buying guide
                  </a>
                ) : null}
              </div>
              {isDemoMode() ? (
                <div className="mt-6">
                  <DemoCatalogNote />
                </div>
              ) : null}
            </div>

            <div className="hero-glass grid grid-cols-3 gap-4 rounded-[1.2rem] p-5">
              <div>
                <p className="stat-label">Reviewed</p>
                <p className="mt-1 font-display text-2xl font-semibold">{products.length}</p>
              </div>
              <div>
                <p className="stat-label">Buying guides</p>
                <p className="mt-1 font-display text-2xl font-semibold">
                  {guides.length}
                </p>
              </div>
              <div>
                <p className="stat-label">Updated</p>
                <p className="mt-1 font-display text-lg font-semibold leading-tight">
                  {latestUpdate
                    ? formatDate(latestUpdate, { month: "short", day: "numeric" })
                    : "Soon"}
                </p>
              </div>
              <p className="col-span-3 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                See the exact variant and buying notes for each pick.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Intro note ----------------------------------------------------- */}
      <section className="section-tight">
        <div className="container-page grid gap-8 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="kicker mb-3">The edit, in context</p>
            <h2 className="display-md max-w-[14ch]">{definition.tagline}</h2>
          </div>
          <div className="space-y-4">
            <p className="body-copy">{definition.intro}</p>
            <div className="flex flex-wrap gap-2">
              {subcategories.map((subcategory) => (
                <span key={subcategory} className="pill-outline">
                  {subcategory}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured ------------------------------------------------------- */}
      {featured.length > 0 ? (
        <section className="section-tight border-t border-line">
          <div className="container-page">
            <SectionHeader
              kicker={theme.id === "kitchen" ? "Kiln picks" : "Editor picks"}
              title="Start with these."
              description={`A short list of ${definition.name.toLowerCase()} pieces that represent the standard of the whole category.`}
            />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((product, index) => (
                <Reveal key={product.slug} delay={index * 0.05}>
                  <article className="surface-elevated h-full p-2">
                    <Link href={`/products/${product.slug}`} className="group block">
                      <div className="relative aspect-[16/10] overflow-hidden rounded-[calc(var(--radius-card)*0.7)] bg-accent-soft">
                        <ProductImage
                          sizes="(min-width: 1280px) 410px, (min-width: 1024px) 31vw, (min-width: 640px) 47vw, 92vw"
                          src={product.image}
                          alt={product.imageAlt || product.name}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-4">
                        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-accent">
                          {product.subcategory ?? definition.name}
                        </p>
                        <h3 className="mt-1.5 font-display text-xl font-semibold leading-tight">
                          {product.name}
                        </h3>
                        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">
                          {product.description}
                        </p>
                        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                          Read the note
                          <ArrowRightIcon className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Catalogue ----------------------------------------------------- */}
      <section id="catalogue" className="section-tight border-t border-line">
        <div className="container-page">
          <SectionHeader
            kicker="The full shelf"
            title={`Every ${definition.name.toLowerCase()} piece, in one place.`}
            description={subcategories.length ? "Filter by subcategory to narrow the selection." : undefined}
          />
          <CategoryGrid
            products={products.map(toProductCard)}
            subcategories={subcategories}
            demoMode={isDemoMode()}
          />
        </div>
      </section>

      {/* Guides -------------------------------------------------------- */}
      {guides.length > 0 ? (
        <section id="guides" className="section-tight border-t border-line">
          <div className="container-page">
            <SectionHeader
              kicker="Go deeper"
              title="The buying guide."
              link={{ href: "/best", label: "All buying guides" }}
            />
            <div className="grid gap-4 md:grid-cols-2">
              {guides.map((guide) => (
                <GuideCard
                  key={guide.slug}
                  guide={guide}
                  image={
                    products.find(
                      (product) => product.slug === guide.picks[0]?.productSlug,
                    )?.image ?? firstGuideImage
                  }
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Closing ------------------------------------------------------- */}
      <section className="section-tight border-t border-line">
        <div className="container-page">
          <div className="surface-elevated grid gap-6 p-6 md:grid-cols-[1fr_auto] md:items-center md:p-8">
            <div>
              <p className="kicker mb-2">
                <SparkIcon className="h-3.5 w-3.5" />
                {theme.ctaNote}
              </p>
              <h2 className="text-2xl font-semibold">Not sure where to start?</h2>
              <p className="body-copy mt-1">
                Read the criteria behind this category, or search the whole
                catalogue for a specific object.
              </p>
              <AffiliateDisclosure className="mt-3" />
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/best" className="btn btn-primary">
                Buying guides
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
