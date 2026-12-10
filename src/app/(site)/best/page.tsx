import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { GuideCard } from "@/components/content/guide-card";
import { ShaderBackdrop } from "@/components/visual/shader-backdrop";
import { DemoCatalogNote } from "@/components/ui/disclosure";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getCatalogProducts } from "@/lib/catalog";
import { getGuides } from "@/lib/content";
import { getCategoryDefinition, getTheme, THEMES } from "@/lib/themes/registry";
import { buildMetadata } from "@/lib/seo/metadata";
import { isDemoMode } from "@/lib/env";

export const metadata: Metadata = buildMetadata({
  title: "Buying Guides — Criteria First, Products Second",
  description:
    "Trestify buying guides explain the criteria behind a category before recommending a product. Kitchen tools, desk hardware, home objects, and training gear, researched without scraped prices or ratings.",
  path: "/best",
  keywords: ["buying guides", "product research", "kitchen buying guide", "home buying guide"],
});

export default async function GuidesIndexPage() {
  const guides = getGuides();
  const products = await getCatalogProducts();
  const theme = THEMES.global;
  const [lead, ...rest] = guides;

  const imageFor = (guideSlug: string) => {
    const guide = guides.find((item) => item.slug === guideSlug);
    const firstSlug = guide?.picks[0]?.productSlug;
    return products.find((product) => product.slug === firstSlug)?.image;
  };

  return (
    <div className="bg-bg text-ink">
      <section className="hero-shell border-b border-line">
        <ShaderBackdrop
          variant={theme.shader.variant}
          base={theme.shader.base}
          colors={theme.shader.colors}
        />
        <div className="container-page hero-content py-10 md:py-14">
          <Breadcrumbs items={[{ name: "Buying Guides", path: "/best" }]} includeJsonLd={false} />
          <div className="mt-8 max-w-3xl">
            <p className="kicker">Buying guides</p>
            <h1 className="display-lg mt-4">
              Criteria first. Products second.
            </h1>
            <p className="lede mt-4">
              A buying guide should leave you better at judging a category, not
              just more likely to buy one thing. Each guide starts with the
              questions we ask, then shows the pieces that survived them.
            </p>
            {isDemoMode() ? (
              <div className="mt-5">
                <DemoCatalogNote />
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container-page">
          {guides.length === 0 ? (
            <div className="empty-state">
              <p className="font-display text-2xl text-ink">Guides are in editorial review.</p>
              <p className="max-w-md">
                Buying guides appear here once a human has verified every claim,
                link, and criterion. In the meantime, the product catalogue is
                fully browsable.
              </p>
              <Link href="/products" className="btn btn-primary btn-sm">
                Browse the edit
              </Link>
            </div>
          ) : (
            <>
              {lead ? (
                <div className="mb-10">
                  <GuideCard
                    guide={lead}
                    image={imageFor(lead.slug)}
                    featured
                  />
                </div>
              ) : null}

              {rest.length > 0 ? (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {rest.map((guide) => {
                    const definition = getCategoryDefinition(guide.categorySlug);
                    const guideTheme = getTheme(definition?.themeId);
                    return (
                      <div key={guide.slug} data-theme={guideTheme.id}>
                        <GuideCard guide={guide} image={imageFor(guide.slug)} />
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>

      <section className="section-tight border-t border-line">
        <div className="container-page">
          <div className="surface-elevated flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="kicker mb-2">The standard behind every guide</p>
              <h2 className="text-2xl font-semibold">No paid placement. No invented testing.</h2>
              <p className="body-copy mt-1 max-w-2xl">
                If we have not used a product, the guide says so. If a claim
                cannot be verified, it does not ship. That is slower — and the
                only way we know to keep the catalogue trustworthy.
              </p>
            </div>
            <Link href="/about" className="btn btn-primary shrink-0">
              Editorial standards
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
