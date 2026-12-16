import { itemListJsonLd } from "@/lib/seo/jsonld";
import { JsonLd } from "@/components/seo/json-ld";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductExplorer } from "@/components/product/product-explorer";
import { ShaderBackdrop } from "@/components/visual/shader-backdrop";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { DemoCatalogNote } from "@/components/ui/disclosure";
import { getCatalogProducts, getCategorySummaries, toProductCard } from "@/lib/catalog";
import { getTheme, THEMES } from "@/lib/themes/registry";
import { buildMetadata } from "@/lib/seo/metadata";
import { isDemoMode } from "@/lib/env";

export const metadata: Metadata = buildMetadata({
  title: "The Edit — Every Product in the Trestify Catalogue",
  description:
    "Browse fashion, beauty and electronics. Filter by category or search for a brand, material or product.",
  path: "/products",
  keywords: [
    "curated products",
    "fashion",
    "beauty",
    "electronics",
    "accessories",
    "independent product catalogue",
  ],
});

export default async function ProductsPage() {
  const products = await getCatalogProducts();
  const categories = await getCategorySummaries();
  const theme = THEMES.global;
  const total = products.length;
  const latest = [...products].sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated))[0];

  return (
    <div className="bg-bg text-ink">
      <section className="hero-shell border-b border-line">
        <ShaderBackdrop
          variant={theme.shader.variant}
          base={theme.shader.base}
          colors={theme.shader.colors}
        />
        <div className="container-page hero-content py-10 md:py-14">
          <Breadcrumbs items={[{ name: "The Edit", path: "/products" }]}  />
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
            <div>
              <p className="kicker">The complete catalogue</p>
              <h1 className="display-lg mt-4 max-w-[18ch]">
                Every piece, with the note that earned it a place.
              </h1>
              <p className="lede mt-4">
                {total} independently researched products across{" "}
                {categories.length} categories. Filter by category, search by material
                or use, and follow any product through to its full editorial
                note.
              </p>
              {isDemoMode() ? (
                <div className="mt-5">
                  <DemoCatalogNote />
                </div>
              ) : null}
            </div>
            <div className="hero-glass rounded-[1.2rem] p-5">
              <p className="stat-label">Catalogue status</p>
              <p className="mt-1 font-display text-2xl font-semibold">
                {total} pieces reviewed
              </p>
              <p className="mt-1 text-xs text-muted">
                {latest?.lastUpdated
                  ? `Last note updated ${new Date(latest.lastUpdated).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                      timeZone: "UTC",
                    })}.`
                  : "Check back for new picks."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {categories.map((category) => {
                  const cardTheme = getTheme(category.themeId);
                  return (
                    <Link
                      key={category.slug}
                      href={`/category/${category.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[0.7rem] font-medium text-muted transition-colors hover:text-ink"
                    >
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full"
                        style={{ background: cardTheme.palette.accent }}
                      />
                      {category.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container-page">
          <h2 className="sr-only">Shop the catalogue</h2>
          <JsonLd data={itemListJsonLd(products)} />
          <ProductExplorer products={products.map(toProductCard)} demoMode={isDemoMode()} />
        </div>
      </section>
    </div>
  );
}
