import { AffiliateCTA } from "@/components/product/affiliate-cta";
import { getEditor } from "@/lib/env";
import { slugify } from "@/lib/slug";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductImage } from "@/components/product/product-image";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { ShaderBackdrop } from "@/components/visual/shader-backdrop";
import { JsonLd } from "@/components/seo/json-ld";
import { GuideCard } from "@/components/content/guide-card";
import { SectionHeader } from "@/components/ui/section-header";
import { AffiliateDisclosure } from "@/components/ui/disclosure";
import { ArrowRightIcon, CheckIcon, SparkIcon } from "@/components/ui/icons";
import { getCatalogProducts, getProductBySlug } from "@/lib/catalog";
import { getGuideBySlug, getGuides } from "@/lib/content";
import { getCategoryDefinition, getTheme } from "@/lib/themes/registry";
import { buildMetadata } from "@/lib/seo/metadata";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from "@/lib/seo/jsonld";
import { SITE_DISCLOSURE } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import type { Product } from "@/types/product";

interface GuidePageProps {
  params: Promise<{ slug: string }>;
}

// Generate each public path on first request, then use the layout's ISR interval.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) {
    return buildMetadata({
      title: "Guide not found",
      description: "This buying guide is no longer available.",
      path: `/best/${slug}`,
      noindex: true,
    });
  }
  return buildMetadata({
    title: guide.seoTitle || guide.title,
    description: guide.seoDescription || guide.dek,
    path: `/best/${guide.slug}`,
    keywords: [guide.category.toLowerCase(), "buying guide", ...guide.picks.map((pick) => pick.productSlug)],
    type: "article",
    modifiedTime: guide.updatedAt,
    section: guide.category,
  });
}

export default async function GuidePage({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();

  const [resolved, allProducts] = await Promise.all([
    Promise.all(guide.picks.map((pick) => getProductBySlug(pick.productSlug))),
    getCatalogProducts(),
  ]);
  const picks = resolved.filter((product): product is Product => Boolean(product));
  const definition = getCategoryDefinition(guide.categorySlug);
  const theme = getTheme(definition?.themeId);
  const related = getGuides()
    .filter((item) => item.slug !== guide.slug)
    .slice(0, 2);

  return (
    <div data-theme={theme.id} className="bg-bg text-ink">
      {picks.length > 0 && <JsonLd data={itemListJsonLd(picks)} />}
      {guide.faq.length > 0 && <JsonLd data={faqJsonLd(guide.faq)} />}
      <JsonLd
        data={articleJsonLd({
          title: guide.title,
          description: guide.seoDescription || guide.dek,
          path: `/best/${guide.slug}`,
          datePublished: guide.updatedAt,
          dateModified: guide.updatedAt,
          section: guide.category,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Buying Guides", path: "/best" },
          { name: guide.title, path: `/best/${guide.slug}` },
        ])}
      />

      <section className="hero-shell border-b border-line">
        <ShaderBackdrop
          variant={theme.shader.variant}
          base={theme.shader.base}
          colors={theme.shader.colors}
        />
        <div className="container-page hero-content py-10 md:py-14">
          <Breadcrumbs
            items={[
              { name: "Buying Guides", path: "/best" },
              { name: guide.title, path: `/best/${guide.slug}` },
            ]}
            includeJsonLd={false}
          />
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
            <div className="max-w-3xl">
              <p className="kicker">{guide.category} · Buying guide</p>
              <h1 className="display-lg mt-4">{guide.title}</h1>
              <p className="lede mt-4">{guide.dek}</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                <span>Updated {formatDate(guide.updatedAt, { month: "long", day: "numeric", year: "numeric" })}</span>
                <span aria-hidden="true">·</span>
                <span>{guide.readTime}</span>
                <span aria-hidden="true">·</span>
                <span>{picks.length} {picks.length === 1 ? "pick" : "picks"}</span>
                <span aria-hidden="true">·</span>
                <Link href="/about">{getEditor().name}</Link>
              </div>
            </div>
            <div className="hero-glass rounded-[1.2rem] p-5">
              <p className="field-label">In this guide</p>
              <ol className="space-y-2">
                <li><a className="link-accent text-sm" href="#criteria">How to choose</a></li>
                {picks.map((product, index) => (
                  <li key={product.slug}>
                    <a
                      href={`#pick-${index + 1}`}
                      className="flex items-baseline gap-2 text-sm text-muted transition-colors hover:text-ink"
                    >
                      <span className="font-mono text-[0.65rem] text-accent">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {product.name}
                    </a>
                  </li>
                ))}
                <li><a className="link-accent text-sm" href="#faq">Questions</a></li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Intro --------------------------------------------------------- */}
      <section className="section-tight">
        <div className="container-prose">
          <div className="editorial-prose">
            {guide.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-6">
            <AffiliateDisclosure compact />
          </div>
        </div>
      </section>

      {/* Criteria ----------------------------------------------------- */}
      <section id="criteria" className="section-tight scroll-mt-24 border-t border-line">
        <div className="container-page">
          <SectionHeader
            kicker="How we judged"
            title="How to choose"
          />
          <div className="grid gap-4 md:grid-cols-2">
            {guide.criteria.map((criterion, index) => (
              <div key={criterion.title} className="surface p-5">
                <p className="font-mono text-xs text-accent">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 font-display text-xl font-semibold">{criterion.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{criterion.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Picks --------------------------------------------------------- */}
      <section className="section-tight border-t border-line">
        <div className="container-page">
          <SectionHeader
            kicker="The picks"
            title="Product notes"
            description="Each pick links to a full editorial note. Prices and availability live on Amazon."
          />
          <div className="space-y-6">
            {picks.map((product, index) => (
              <article
                key={product.slug}
                id={`pick-${index + 1}`}
                className="surface scroll-mt-24 overflow-hidden md:grid md:grid-cols-[0.9fr_1.1fr]"
              >
                <Link
                  href={`/products/${product.slug}`}
                  className="relative block aspect-[16/11] overflow-hidden bg-accent-soft md:aspect-auto md:h-full"
                >
                  <ProductImage
                    sizes="(min-width: 1280px) 560px, (min-width: 768px) 45vw, 92vw"
                    src={product.image}
                    alt={product.imageAlt || product.name}
                    className="absolute inset-0 h-full w-full object-contain transition-transform duration-700 hover:scale-[1.03]"
                  />
                  <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 font-display text-sm font-semibold text-ink backdrop-blur">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </Link>
                <div className="flex flex-col gap-3 p-5 md:p-7">
                  <div>
                    <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-accent">
                      {product.subcategory ?? product.category}
                      {product.brand ? ` · ${product.brand}` : ""}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold leading-tight">
                      <Link href={`/products/${product.slug}`} className="hover:text-accent">
                        {product.name}
                      </Link>
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-muted">
                    {guide.picks.find(pick => pick.productSlug === product.slug)?.note}
                  </p>
                  {product.keyFeatures.length > 0 ? (
                    <ul className="space-y-1.5">
                      {product.keyFeatures.slice(0, 3).map((feature) => (
                        <li key={feature} className="flex items-start gap-2 text-xs text-muted">
                          <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                    <Link href={`/products/${product.slug}`} className="btn btn-primary btn-sm">
                      Read the full note
                    </Link>
                    <AffiliateCTA product={product} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ ---------------------------------------------------------- */}
      {guide.faq.length > 0 ? (
        <section id="faq" className="section-tight scroll-mt-24 border-t border-line">
          <div className="container-prose">
            <h2 className="kicker mb-4">Questions</h2>
            <div className="divide-y divide-line border-y border-line">
              {guide.faq.map((item) => (
                <details key={item.question} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[0.98rem] font-semibold text-ink">
                    {item.question}
                    <span className="shrink-0 text-accent transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Closing ------------------------------------------------------ */}
      <section className="section-tight border-t border-line">
        <div className="container-prose">
          <div className="editorial-prose">
            <blockquote>{guide.closing}</blockquote>
          </div>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted">{SITE_DISCLOSURE}</p>
            <Link href="/products" className="btn btn-primary">
              Browse the catalogue
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Related ------------------------------------------------------ */}
      {related.length > 0 ? (
        <section className="section-tight border-t border-line">
          <div className="container-page">
            <SectionHeader
              kicker="Keep reading"
              title="More buying guides."
              link={{ href: "/best", label: "All guides" }}
            />
            <div className="grid gap-4 md:grid-cols-2">
              {related.map((item) => (
                <div key={item.slug} data-theme={getTheme(getCategoryDefinition(item.categorySlug)?.themeId).id}>
                  <GuideCard
                    guide={item}
                    image={
                      allProducts.find(
                        (product) => product.slug === item.picks[0]?.productSlug,
                      )?.image
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Final CTA ---------------------------------------------------- */}
      <section className="section-tight border-t border-line">
        <div className="container-page">
          <div className="surface-elevated flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="kicker mb-1">
                <SparkIcon className="h-3.5 w-3.5" />
                A note on trust
              </p>
              <p className="text-sm text-muted">
                Every pick above has a full editorial page. If a product leaves
                the catalogue, the note is updated or removed.
              </p>
            </div>
            {allProducts.some(p => slugify(p.category) === guide.categorySlug) &&
            <Link href={`/category/${guide.categorySlug}`} className="btn btn-ghost">
              Explore {guide.category}
            </Link>}
          </div>
        </div>
      </section>
    </div>
  );
}
