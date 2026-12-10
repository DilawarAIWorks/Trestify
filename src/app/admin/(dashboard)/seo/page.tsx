import Link from "next/link";
import type { Metadata } from "next";
import {
  AdminCard,
  AdminPageHeader,
  AdminStat,
} from "@/components/admin/ui";
import {
  ArrowUpRightIcon,
  CheckIcon,
  SearchIcon,
  ShieldIcon,
} from "@/components/ui/icons";
import { getAdminProducts } from "@/lib/catalog";
import { getGuides, getPosts } from "@/lib/content";
import { getSiteUrl, isDemoMode } from "@/lib/env";
import { formatDate, formatNumber } from "@/lib/utils";
import type { Product } from "@/types/product";

export const metadata: Metadata = { title: "SEO Manager" };

interface SeoCheck {
  product: Product;
  title: string;
  description: string;
  issues: string[];
  good: boolean;
}

function auditProduct(product: Product, duplicateTitles: Set<string>, duplicateDescriptions: Set<string>): SeoCheck {
  const title = product.seoTitle || product.name;
  const description = product.seoDescription || product.description;
  const issues: string[] = [];

  if (!product.seoTitle.trim()) issues.push("Missing explicit SEO title");
  if (!product.seoDescription.trim()) issues.push("Missing SEO description");
  if (title.length < 25) issues.push("Title is short");
  if (title.length > 65) issues.push("Title may truncate in search");
  if (description.length < 80) issues.push("Description is short");
  if (description.length > 165) issues.push("Description may truncate");
  if (duplicateTitles.has(title.toLowerCase())) issues.push("Duplicate title");
  if (duplicateDescriptions.has(description.toLowerCase())) issues.push("Duplicate description");
  if (product.imageStatus === "missing") issues.push("Missing product image");
  if (!product.keywords.length) issues.push("No keywords");

  return { product, title, description, issues, good: issues.length === 0 };
}

export default async function AdminSeoPage() {
  const products = await getAdminProducts();
  const guides = getGuides();
  const posts = getPosts();
  const published = products.filter((product) => product.published);

  const titleCounts = new Map<string, number>();
  const descriptionCounts = new Map<string, number>();
  for (const product of published) {
    const title = (product.seoTitle || product.name).toLowerCase();
    const description = (product.seoDescription || product.description).toLowerCase();
    titleCounts.set(title, (titleCounts.get(title) ?? 0) + 1);
    descriptionCounts.set(description, (descriptionCounts.get(description) ?? 0) + 1);
  }
  const duplicateTitles = new Set(
    Array.from(titleCounts.entries())
      .filter(([, count]) => count > 1)
      .map(([title]) => title),
  );
  const duplicateDescriptions = new Set(
    Array.from(descriptionCounts.entries())
      .filter(([, count]) => count > 1)
      .map(([description]) => description),
  );

  const checks = published.map((product) =>
    auditProduct(product, duplicateTitles, duplicateDescriptions),
  );
  const good = checks.filter((check) => check.good);
  const needsWork = checks.filter((check) => !check.good);
  const latest = published
    .map((product) => product.lastUpdated)
    .sort()
    .at(-1);
  const siteUrl = getSiteUrl();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Governance"
        title="SEO manager"
        description="Metadata coverage, title and description length, duplicate detection, canonical URL policy, and crawlability for the public catalogue."
        actions={
          <>
            <Link href="/sitemap.xml" target="_blank" rel="noopener" className="admin-chip">
              sitemap.xml
              <ArrowUpRightIcon className="h-3 w-3" />
            </Link>
            <Link href="/robots.txt" target="_blank" rel="noopener" className="admin-chip">
              robots.txt
              <ArrowUpRightIcon className="h-3 w-3" />
            </Link>
          </>
        }
      />

      {isDemoMode() ? (
        <div className="admin-banner mb-4">
          <SearchIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Demo content is active.</strong> Guides and journal posts are
            fixtures and will be hidden automatically when demo mode is disabled
            unless replaced with reviewed editorial content.
          </p>
        </div>
      ) : null}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat
          label="SEO-complete products"
          value={`${good.length}/${published.length}`}
          note="Title, description, keywords, image"
        />
        <AdminStat
          label="Needs review"
          value={formatNumber(needsWork.length)}
          note="Warnings are guidance, not blockers"
          accent={needsWork.length > 0}
        />
        <AdminStat
          label="Guides / journal posts"
          value={`${guides.length} / ${posts.length}`}
          note={isDemoMode() ? "Demo fixtures" : "Published editorial"}
        />
        <AdminStat
          label="Latest catalogue update"
          value={latest ? formatDate(latest, { month: "short", day: "numeric" }) : "—"}
          note={latest ? "UTC" : "No products yet"}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <AdminCard title="Product metadata audit" padded={false}>
          {checks.length === 0 ? (
            <p className="p-4 text-xs text-[var(--admin-muted)]">
              No published products to audit.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Assessment</th>
                    <th className="text-right">Open</th>
                  </tr>
                </thead>
                <tbody>
                  {checks.map((check) => (
                    <tr key={check.product.slug}>
                      <td>
                        <span className="font-medium">{check.product.name}</span>
                        <span className="block font-mono text-[0.62rem] text-[var(--admin-muted)]">
                          /products/{check.product.slug}
                        </span>
                      </td>
                      <td>
                        <span className="tabular-nums">{check.title.length}</span>
                        <span className="block text-[0.62rem] text-[var(--admin-muted)]">
                          chars
                        </span>
                      </td>
                      <td>
                        <span className="tabular-nums">{check.description.length}</span>
                        <span className="block text-[0.62rem] text-[var(--admin-muted)]">
                          chars
                        </span>
                      </td>
                      <td>
                        {check.good ? (
                          <span className="admin-chip" data-active="true">
                            Complete
                          </span>
                        ) : (
                          <details className="min-w-[10rem]">
                            <summary className="cursor-pointer text-[0.68rem] font-semibold text-[var(--admin-accent)]">
                              {check.issues.length} warning
                              {check.issues.length === 1 ? "" : "s"}
                            </summary>
                            <ul className="mt-1 space-y-1 text-[0.65rem] leading-relaxed text-[var(--admin-muted)]">
                              {check.issues.map((issue) => (
                                <li key={issue}>· {issue}</li>
                              ))}
                            </ul>
                          </details>
                        )}
                      </td>
                      <td className="text-right">
                        <Link
                          href={`/products/${check.product.slug}`}
                          target="_blank"
                          rel="noopener"
                          className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-[var(--admin-accent)]"
                        >
                          View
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

        <div className="space-y-4">
          <AdminCard title="Technical coverage">
            <ul className="space-y-2.5 text-[0.74rem] leading-relaxed text-[var(--admin-muted)]">
              {[
                ["Canonical URLs", "Built per route from NEXT_PUBLIC_SITE_URL"],
                ["Open Graph + Twitter cards", "1200×630 image on every page"],
                ["JSON-LD", "Organization, WebSite, BreadcrumbList, Article, Product"],
                ["Sitemap", "/sitemap.xml includes products, categories, guides, posts"],
                ["Robots", "/robots.txt blocks /admin, /api, /out"],
                ["Admin noindex", "Middleware + metadata + headers"],
                ["No fabricated commerce data", "Product schema omits price, rating, availability"],
              ].map(([label, note]) => (
                <li key={label} className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                  <span>
                    <strong className="text-[var(--admin-ink)]">{label}</strong>
                    <span className="block text-[0.68rem]">{note}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 border-t border-[var(--admin-line)] pt-3 text-[0.65rem] text-[var(--admin-muted)]">
              <p>
                Site URL: <code className="font-mono">{siteUrl}</code>
              </p>
              <p className="mt-1">
                Change it in deployment env before submitting the sitemap to
                Search Console.
              </p>
            </div>
          </AdminCard>

          <AdminCard title="Crawl policy">
            <p className="text-[0.74rem] leading-relaxed text-[var(--admin-muted)]">
              Public catalogue pages are indexable. Private, API, outbound
              redirect, and search-result pages are deliberately excluded.
            </p>
            <div className="mt-3 space-y-1.5 font-mono text-[0.65rem] text-[var(--admin-ink)]">
              <p>✓ /products, /category, /best, /blog</p>
              <p>✕ /admin/*</p>
              <p>✕ /api/*</p>
              <p>✕ /out/*</p>
              <p>✕ /search?q=…</p>
            </div>
          </AdminCard>

          <AdminCard title="Content source">
            <p className="text-[0.74rem] leading-relaxed text-[var(--admin-muted)]">
              {guides.length + posts.length > 0
                ? `${guides.length} buying guides and ${posts.length} journal posts are present. ${
                    isDemoMode()
                      ? "They are demo fixtures and are clearly labelled on the storefront."
                      : "They are treated as reviewed editorial content."
                  }`
                : "No buying guides or journal posts are published. The catalogue remains complete without them."}
            </p>
            <Link
              href="/best"
              target="_blank"
              rel="noopener"
              className="mt-3 inline-flex items-center gap-1.5 text-[0.7rem] font-semibold text-[var(--admin-accent)]"
            >
              Open buying guides
              <ArrowUpRightIcon className="h-3 w-3" />
            </Link>
          </AdminCard>
        </div>
      </div>

      {needsWork.length > 0 ? (
        <div className="mt-4 admin-banner">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Warnings are editorial guidance.</strong> Length ranges are
            heuristics, not ranking rules. A concise 22-character title can be the
            right choice; the audit exists to catch accidental omissions, not to
            force a template.
          </p>
        </div>
      ) : null}
    </div>
  );
}
