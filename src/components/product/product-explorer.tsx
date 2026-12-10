"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ProductCard } from "@/components/product/product-card";
import { SearchIcon } from "@/components/ui/icons";
import { slugify } from "@/lib/slug";
import type { Product } from "@/types/product";

interface ProductExplorerProps {
  products: Product[];
  demoMode: boolean;
}

type SortKey = "featured" | "recent" | "name";

export function ProductExplorer({ products, demoMode }: ProductExplorerProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortKey>("featured");

  const categories = useMemo(() => {
    const map = new Map<string, { name: string; count: number }>();
    for (const product of products) {
      const slug = slugify(product.category);
      const entry = map.get(slug);
      if (entry) entry.count += 1;
      else map.set(slug, { name: product.category, count: 1 });
    }
    return Array.from(map.entries())
      .map(([slug, value]) => ({ slug, ...value }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [products]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    let list = products.filter((product) => {
      const matchesCategory =
        category === "All" || slugify(product.category) === category;
      if (!matchesCategory) return false;
      if (!normalized) return true;
      const haystack = [
        product.name,
        product.brand ?? "",
        product.category,
        product.subcategory ?? "",
        product.description,
        ...product.keywords,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });

    if (sort === "recent") {
      list = [...list].sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
    } else if (sort === "name") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list = [...list].sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return b.lastUpdated.localeCompare(a.lastUpdated);
      });
    }
    return list;
  }, [products, query, category, sort]);

  return (
    <div>
      <div className="surface-elevated sticky top-[4.4rem] z-20 mb-7 flex flex-col gap-3 p-3 md:flex-row md:items-center">
        <label className="flex flex-1 items-center gap-2 rounded-full border border-line bg-bg px-3.5 py-2">
          <SearchIcon className="h-4 w-4 shrink-0 text-muted" />
          <span className="sr-only">Filter products</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by name, material, or use…"
            className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
            type="search"
          />
        </label>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="product-sort">
            Sort products
          </label>
          <select
            id="product-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="field-select w-auto min-w-[9rem] rounded-full py-2 text-xs"
          >
            <option value="featured">Featured first</option>
            <option value="recent">Recently updated</option>
            <option value="name">A → Z</option>
          </select>
          <span className="whitespace-nowrap rounded-full border border-line px-3 py-2 text-xs text-muted">
            {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
          </span>
        </div>
      </div>

      <div className="chip-row mb-7" role="group" aria-label="Filter by category">
        <button
          type="button"
          className="chip"
          aria-pressed={category === "All"}
          onClick={() => setCategory("All")}
        >
          All
          <span className="text-[0.65rem] opacity-60">{products.length}</span>
        </button>
        {categories.map((item) => (
          <button
            key={item.slug}
            type="button"
            className="chip"
            aria-pressed={category === item.slug}
            onClick={() => setCategory(item.slug)}
          >
            {item.name}
            <span className="text-[0.65rem] opacity-60">{item.count}</span>
          </button>
        ))}
      </div>

      <motion.div layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((product) => (
            <motion.div
              key={product.slug}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.22 }}
            >
              <ProductCard product={product} demoMode={demoMode} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 ? (
        <div className="empty-state mt-4">
          <p className="font-display text-xl text-ink">No pieces match that filter.</p>
          <p>Try a broader term or reset the category.</p>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
          >
            Reset filters
          </button>
        </div>
      ) : null}
    </div>
  );
}
