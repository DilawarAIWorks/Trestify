import { SITE_DISCLOSURE } from "@/lib/site";
import { cn } from "@/lib/utils";

export function AffiliateDisclosure({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <p
      className={cn(
        "text-muted text-xs leading-relaxed",
        compact ? "text-[0.7rem]" : "text-[0.78rem]",
        className,
      )}
    >
      <strong className="font-semibold text-ink">Affiliate disclosure.</strong>{" "}
      {SITE_DISCLOSURE} If you buy through a link on this page, we may earn a
      commission at no extra cost to you.
    </p>
  );
}

export function DemoCatalogNote({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        "inline-flex flex-wrap items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-[0.68rem] font-medium text-muted",
        className,
      )}
    >
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500" />
      Demo catalogue — sample products and placeholder imagery for local
      evaluation.
    </p>
  );
}
