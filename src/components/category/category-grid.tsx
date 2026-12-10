"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/types/product";

interface CategoryGridProps {
  products: Product[];
  subcategories: string[];
  demoMode: boolean;
}

export function CategoryGrid({ products, subcategories, demoMode }: CategoryGridProps) {
  const [active, setActive] = useState<string>("All");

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

  if (products.length === 0) {
    return (
      <div className="empty-state">
        <p className="font-display text-xl text-ink">This shelf is being curated.</p>
        <p>Products appear here after the next sheet sync.</p>
      </div>
    );
  }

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
            <span className="text-[0.65rem] opacity-60">{products.length}</span>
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
              <span className="text-[0.65rem] opacity-60">
                {counts.get(subcategory) ?? 0}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((product) => (
            <motion.div
              key={product.slug}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProductCard product={product} demoMode={demoMode} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">
          No products in this subcategory yet. Choose another shelf.
        </p>
      ) : null}
    </div>
  );
}
