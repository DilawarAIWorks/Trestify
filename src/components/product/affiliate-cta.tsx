import type { Product } from "@/types/product";
import type { ThemeDefinition } from "@/types/theme";
import { ExternalIcon } from "@/components/ui/icons";
import { SITE_DISCLOSURE } from "@/lib/site";
import { cn } from "@/lib/utils";

interface AffiliateCTAProps {
  product: Product;
  theme: ThemeDefinition;
  className?: string;
  label?: string;
  showNote?: boolean;
}

export function AffiliateCTA({
  product,
  theme,
  className,
  label,
  showNote = true,
}: AffiliateCTAProps) {
  return (
    <div className={cn("affiliate-cta", className)}>
      <a
        href={`/out/${product.slug}`}
        rel="sponsored nofollow noopener"
        className="btn btn-primary btn-lg justify-between"
        data-affiliate-link="true"
      >
        <span>{label ?? theme.ctaLabel}</span>
        <ExternalIcon className="h-4 w-4" />
      </a>
      {showNote ? (
        <p className="affiliate-note">
          <strong className="font-semibold text-ink">Affiliate link.</strong>{" "}
          {SITE_DISCLOSURE} {theme.ctaNote}
        </p>
      ) : null}
      <p className="affiliate-note">
        Price, availability, and seller details are shown on Amazon — never
        mirrored here.
      </p>
    </div>
  );
}

export function InlineAffiliateButton({
  product,
  label,
  className,
}: {
  product: Product;
  label: string;
  className?: string;
}) {
  return (
    <a
      href={`/out/${product.slug}`}
      rel="sponsored nofollow noopener"
      className={cn("btn btn-primary", className)}
      data-affiliate-link="true"
    >
      {label}
      <ExternalIcon className="h-4 w-4" />
    </a>
  );
}
