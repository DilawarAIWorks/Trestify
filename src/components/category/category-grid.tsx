"use client";

import { useCatalogueParams } from "@/components/product/use-catalogue-params";
import { useMemo } from "react";
import { ProductCard } from "@/components/product/product-card";
import type { ProductCardData } from "@/types/product";

interface CategoryGridProps {
  products: ProductCardData[];
  subcategories: string[];
  demoMode: boolean;
}

export function CategoryGrid({ products, subcategories, demoMode }: CategoryGridProps) {
  const { params, update } = useCatalogueParams();
  const selected = params.get("subcategory");
  const active = selected && subcategories.includes(selected) ? selected : "All";
  const setActive = (value: string) => update({ subcategory: value === "All" ? "" : value });

  const filtered = useMemo(() => {
    if (active === "All") return products;
    return products.filter((product) => product.subcategory === active);
  }, [active, products]);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const product of products) {
      if (product.subcategory) {
        map.set(product.subcategory, (map.get(product.subcategory) ?? 0) + 1);
      }
    }
    return map;
  }, [products]);

  return (
    <div>
      {subcategories.length > 0 ? (
        <div className="chip-row mb-7" role="group" aria-label="Filter by subcategory">
          <button
            type="button"
            className="chip"
            aria-pressed={active === "All"}
            onClick={() => setActive("All")}
          >
            All
            <span className="text-[0.65rem]">{products.length}</span>
          </button>
          {subcategories.map((subcategory) => (
            <button
              key={subcategory}
              type="button"
              className="chip"
              aria-pressed={active === subcategory}
              onClick={() => setActive(subcategory)}
            >
              {subcategory}
              <span className="text-[0.65rem]">
                {counts.get(subcategory) ?? 0}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product, index) => (
            <ProductCard priority={index === 0} key={product.slug} product={product} demoMode={demoMode} />
          ))}
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">
          No products in this subcategory yet. Choose another shelf.
        </p>
      ) : null}
    </div>
  );
}
