import Link from "next/link";
import type { Metadata } from "next";
import { AdminCard, AdminPageHeader, AdminStat } from "@/components/admin/ui";
import { AdminProductsTable } from "@/components/admin/products-table";
import { RefreshIcon, SheetIcon, ShieldIcon } from "@/components/ui/icons";
import { getAdminProducts } from "@/lib/catalog";
import { isValidAmazonAffiliateUrl } from "@/lib/amazon";
import { getAmazonTag, isDemoMode } from "@/lib/env";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const products = await getAdminProducts();
  const tag = getAmazonTag();
  const published = products.filter((product) => product.published);
  const featured = published.filter((product) => product.featured);
  const missingImages = published.filter((product) => product.imageStatus === "missing");
  const invalidLinks = published.filter(
    (product) => !isValidAmazonAffiliateUrl(product.affiliateUrl, tag),
  );

  return (
    <div>
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Products"
        description="The synced catalogue exactly as the storefront sees it. Products are created and edited in Google Sheets; this console audits what arrived."
        actions={
          <Link href="/admin/sync" className="admin-chip">
            <RefreshIcon className="h-3.5 w-3.5" />
            Sync from sheet
          </Link>
        }
      />

      {isDemoMode() ? (
        <div className="admin-banner mb-4">
          <SheetIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>Showing demo fixtures.</strong> These products are served
            from the local demo dataset, not your Google Sheet. Connect
            credentials and disable demo mode for live inventory.
          </p>
        </div>
      ) : null}

      {invalidLinks.length > 0 ? (
        <div className="admin-banner admin-warning mb-4">
          <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <strong>{invalidLinks.length} product links need attention.</strong>{" "}
            Each affiliate URL must be a full Amazon marketplace URL carrying the
            tag <code className="font-mono">{tag || "(unset)"}</code>. Invalid
            links are blocked at the redirect.
          </p>
        </div>
      ) : null}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat label="Total products" value={formatNumber(products.length)} />
        <AdminStat label="Published" value={formatNumber(published.length)} />
        <AdminStat label="Featured" value={formatNumber(featured.length)} />
        <AdminStat
          label="Missing imagery"
          value={formatNumber(missingImages.length)}
          note={missingImages.length > 0 ? "Using themed placeholders" : "All images resolved"}
          accent={missingImages.length > 0}
        />
      </div>

      <AdminProductsTable products={products} />

      <div className="mt-4">
        <AdminCard title="Editing model">
          <div className="grid gap-4 text-[0.78rem] leading-relaxed text-[var(--admin-muted)] md:grid-cols-3">
            <div>
              <p className="font-semibold text-[var(--admin-ink)]">Source of truth</p>
              <p className="mt-1">
                Google Sheets owns names, descriptions, images, links, and
                publish state. The site never edits your inventory in place.
              </p>
            </div>
            <div>
              <p className="font-semibold text-[var(--admin-ink)]">Publication</p>
              <p className="mt-1">
                Rows marked Published and carrying a valid Associates tag replace
                the live catalogue atomically. Invalid rows are skipped with
                diagnostics.
              </p>
            </div>
            <div>
              <p className="font-semibold text-[var(--admin-ink)]">Removals</p>
              <p className="mt-1">
                Removing a row unpublishes the product after sync. Old outbound
                links stop resolving because the redirect is allowlist-only.
              </p>
            </div>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
