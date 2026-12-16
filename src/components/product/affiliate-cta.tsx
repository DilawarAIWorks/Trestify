import type { Product } from "@/types/product";
import { ExternalIcon } from "@/components/ui/icons";
import { SITE_DISCLOSURE } from "@/lib/site";
import { amazonDestinations } from "@/lib/marketplaces";

export function AffiliateCTA({ product }: { product: Product }) {
  const markets = amazonDestinations(product.affiliateUrl);
  if (!markets.length) return <p>Amazon link unavailable.</p>;
  return (
    <div className="affiliate-cta">
      <div className="flex flex-wrap items-center gap-3">
        {markets.map(({ market, host }, index) => (
          <a
            key={market}
            href={`/out/${product.slug}${index ? "?market=" + market : ""}`}
            rel="sponsored nofollow noopener"
            className={index ? "link-accent text-sm" : "btn btn-primary btn-lg justify-between"}
            data-affiliate-link="true"
          >
            {index ? host : "View on Amazon US"}
            <ExternalIcon className="h-4 w-4" />
          </a>
        ))}
      </div>
      <p className="affiliate-note">
        <strong className="font-semibold text-ink">Affiliate link.</strong> {SITE_DISCLOSURE}
      </p>
      <p className="affiliate-note">
        Check the selected variant, current price and shipping to your address on Amazon.
        {markets.length > 1 && " Choices and availability vary by country."}
      </p>
    </div>
  );
}
