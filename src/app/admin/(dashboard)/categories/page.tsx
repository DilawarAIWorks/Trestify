import Link from "next/link";
import type { Metadata } from "next";
import { AdminCard, AdminPageHeader } from "@/components/admin/ui";
import { ArrowUpRightIcon, LayersIcon } from "@/components/ui/icons";
import { getAdminProducts, getCategorySummaries } from "@/lib/catalog";
import { getPrimaryCategoryDefinitions, THEMES } from "@/lib/themes/registry";
import { THEME_IDS, type ThemeDefinition } from "@/types/theme";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Categories & Themes" };

function SwatchRow({ theme }: { theme: ThemeDefinition }) {
  const swatches: { label: string; value: string }[] = [
    { label: "Background", value: theme.palette.bg },
    { label: "Surface", value: theme.palette.surface },
    { label: "Ink", value: theme.palette.textPrimary },
    { label: "Muted", value: theme.palette.textMuted },
    { label: "Accent", value: theme.palette.accent },
    { label: "Accent 2", value: theme.palette.accent2 },
  ];
  return (
    <div className="flex flex-wrap gap-1.5">
      {swatches.map((swatch) => (
        <span
          key={swatch.label}
          title={`${swatch.label}: ${swatch.value}`}
          className="h-6 w-6 rounded-full border border-black/10"
          style={{ background: swatch.value }}
        />
      ))}
    </div>
  );
}

export default async function AdminCategoriesPage() {
  const [products, summaries] = await Promise.all([getAdminProducts(), getCategorySummaries()]);
  const primary = getPrimaryCategoryDefinitions();
  const summaryBySlug = new Map(summaries.map((summary) => [summary.slug, summary]));
  const counts = new Map<string, number>();
  for (const product of products) {
    counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  }
  const customCategories = summaries.filter((summary) => !summary.primary);
  const themeList = THEME_IDS.map((id) => THEMES[id]);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Design registry"
        title="Categories & themes"
        description="Six complete token sets power the storefront. Primary rooms are curated; any new category in the sheet falls back to the editorial theme automatically."
      />

      <div className="admin-banner mb-4">
        <LayersIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>How resolution works.</strong> A product&apos;s category maps to
          a primary theme (kitchen, electronics, home, fitness). A product-level
          <code className="mx-1 font-mono">theme_override</code> can select any
          registered theme. Unknown categories use{" "}
          <code className="font-mono">editorial</code>, so new inventory ships
          without a layout change.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {themeList.map((theme) => {
          const mapped = primary.find((category) => category.themeId === theme.id);
          const categoryCount = mapped ? counts.get(mapped.name) ?? 0 : 0;
          return (
            <AdminCard key={theme.id} className="overflow-hidden" padded={false}>
              <div className="flex items-start justify-between gap-3 border-b border-[var(--admin-line)] px-4 py-3">
                <div>
                  <p className="admin-eyebrow">Theme · {theme.id}</p>
                  <h2 className="mt-0.5 font-display text-lg font-semibold text-[var(--admin-ink)]">
                    {theme.label}
                  </h2>
                </div>
                {mapped ? (
                  <Link
                    href={`/category/${mapped.slug}`}
                    target="_blank"
                    rel="noopener"
                    className="admin-chip"
                  >
                    Preview
                    <ArrowUpRightIcon className="h-3 w-3" />
                  </Link>
                ) : (
                  <span className="admin-chip">{theme.id === "global" ? "Shell" : "Fallback"}</span>
                )}
              </div>

              <div className="relative aspect-[16/7] overflow-hidden bg-[#ebe5da]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={theme.sampleImage}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/45 to-transparent p-3">
                  <p className="max-w-[85%] text-xs font-medium text-white">{theme.tagline}</p>
                  <SwatchRow theme={theme} />
                </div>
              </div>

              <dl className="space-y-2 px-4 py-3 text-[0.72rem]">
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[var(--admin-muted)]">Display font</dt>
                  <dd className="text-right font-mono text-[0.65rem] text-[var(--admin-ink)]">
                    {theme.fonts.display}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-[var(--admin-muted)]">Body font</dt>
                  <dd className="text-right font-mono text-[0.65rem] text-[var(--admin-ink)]">
                    {theme.fonts.body}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--admin-muted)]">Shader</dt>
                  <dd className="font-mono text-[0.65rem] text-[var(--admin-ink)]">
                    {theme.shader.variant}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--admin-muted)]">Card / CTA radius</dt>
                  <dd className="font-mono text-[0.65rem] text-[var(--admin-ink)]">
                    {theme.radiusCard} / {theme.radiusCta}
                  </dd>
                </div>
                {mapped ? (
                  <div className="flex items-center justify-between gap-3 border-t border-[var(--admin-line)] pt-2">
                    <dt className="text-[var(--admin-muted)]">
                      Mapped category
                    </dt>
                    <dd className="text-right text-[var(--admin-ink)]">
                      {mapped.name} · {formatNumber(categoryCount)} products
                    </dd>
                  </div>
                ) : null}
              </dl>
            </AdminCard>
          );
        })}
      </div>

      <div className="mt-6">
        <AdminCard title="Sheet-driven / dynamic categories">
          {customCategories.length === 0 ? (
            <p className="text-[0.78rem] leading-relaxed text-[var(--admin-muted)]">
              No unpublished or custom categories are present in the current
              catalogue. Add a category to the sheet and sync: it will appear here
              with the editorial fallback theme, then on the storefront at{" "}
              <code className="font-mono">/category/&lt;slug&gt;</code>.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Slug</th>
                    <th>Theme</th>
                    <th>Products</th>
                    <th>Open</th>
                  </tr>
                </thead>
                <tbody>
                  {customCategories.map((summary) => (
                    <tr key={summary.slug}>
                      <td className="font-medium">{summary.name}</td>
                      <td className="font-mono text-[0.68rem] text-[var(--admin-muted)]">
                        {summary.slug}
                      </td>
                      <td>
                        <span className="admin-chip">{summary.themeId}</span>
                      </td>
                      <td className="tabular-nums">{summary.count}</td>
                      <td>
                        <Link
                          href={`/category/${summary.slug}`}
                          target="_blank"
                          rel="noopener"
                          className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-[var(--admin-accent)]"
                        >
                          Open
                          <ArrowUpRightIcon className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {primary.map((category) => {
          const summary = summaryBySlug.get(category.slug);
          return (
            <AdminCard key={category.slug} title={category.name}>
              <p className="text-[0.78rem] leading-relaxed text-[var(--admin-muted)]">
                {category.description}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.68rem]">
                <span className="admin-chip">Theme · {category.themeId}</span>
                <span className="admin-chip">
                  {formatNumber(summary?.count ?? 0)} published
                </span>
                {category.subcategories.slice(0, 3).map((subcategory) => (
                  <span key={subcategory} className="admin-chip">
                    {subcategory}
                  </span>
                ))}
              </div>
            </AdminCard>
          );
        })}
      </div>
    </div>
  );
}
