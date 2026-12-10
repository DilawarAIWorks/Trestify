import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/ui/icons";
import type { Product } from "@/types/product";
import { truncate } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  compact?: boolean;
  demoMode?: boolean;
}

export function ProductCard({ product, compact = false, demoMode = false }: ProductCardProps) {
  return (
    <article className="card-product group">
      <Link
        href={`/products/${product.slug}`}
        className="relative block overflow-hidden"
        aria-label={`${product.name} — read the full note`}
      >
        <div className={`card-media ${compact ? "media-square" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image}
            alt={`${product.name}${product.brand ? ` by ${product.brand}` : ""}`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
            <span className="pill">{product.category}</span>
            {product.featured ? (
              <span className="pill-outline bg-surface/85 backdrop-blur">Editor pick</span>
            ) : null}
          </div>
          {demoMode && product.imageStatus === "demo" ? (
            <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur">
              Demo imagery
            </span>
          ) : null}
        </div>
      </Link>

      <div className="card-body">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {product.brand ? <p className="card-meta">{product.brand}</p> : null}
            <h3 className="card-title mt-0.5">
              <Link href={`/products/${product.slug}`} className="hover:text-accent">
                {product.name}
              </Link>
            </h3>
          </div>
          <Link
            href={`/products/${product.slug}`}
            aria-label={`Open ${product.name}`}
            className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-colors group-hover:border-accent group-hover:text-accent"
          >
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
        <p className="text-sm leading-relaxed text-muted">
          {truncate(product.description, compact ? 92 : 132)}
        </p>
        <div className="mt-1 flex items-center gap-2 text-[0.7rem] text-muted">
          {product.subcategory ? (
            <>
              <span>{product.subcategory}</span>
              <span aria-hidden="true">·</span>
            </>
          ) : null}
          <span>Researched, not scraped</span>
        </div>
      </div>
    </article>
  );
}
