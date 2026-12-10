import Link from "next/link";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, type BreadcrumbItem } from "@/lib/seo/jsonld";
import { cn } from "@/lib/utils";

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  includeJsonLd?: boolean;
}

export function Breadcrumbs({ items, className, includeJsonLd = true }: BreadcrumbsProps) {
  const all: BreadcrumbItem[] = [{ name: "Home", path: "/" }, ...items];
  return (
    <>
      {includeJsonLd ? <JsonLd data={breadcrumbJsonLd(all)} /> : null}
      <nav aria-label="Breadcrumb" className={cn("text-xs text-muted", className)}>
        <ol className="flex flex-wrap items-center gap-1.5">
          {all.map((item, index) => {
            const last = index === all.length - 1;
            return (
              <li key={`${item.path}-${index}`} className="flex items-center gap-1.5">
                {last ? (
                  <span aria-current="page" className="text-ink">
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.path} className="transition-colors hover:text-ink">
                    {item.name}
                  </Link>
                )}
                {!last ? (
                  <span aria-hidden="true" className="text-muted/60">
                    /
                  </span>
                ) : null}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
