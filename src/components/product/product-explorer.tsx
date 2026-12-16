"use client";

import { useCatalogueParams } from "./use-catalogue-params";
import { MarketData } from "./market-data";
import { useMemo } from "react";
import { ProductCard } from "@/components/product/product-card";
import { SearchIcon } from "@/components/ui/icons";
import { slugify } from "@/lib/slug";
import type { ProductCardData } from "@/types/product";

interface ProductExplorerProps {
  products: ProductCardData[];
  demoMode: boolean;
}


export function ProductExplorer({ products, demoMode }: ProductExplorerProps) {
  const { params, update } = useCatalogueParams();
  const query = params.get("q") || "";
  const sort = params.get("sort") || "featured";
  const hasPrice = products.some(p => p.marketData?.price != null);
  const hasRating = products.some(p => p.marketData?.rating != null);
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

  const category = categories.find(item => item.slug === params.get("category"))?.slug || "All";
  const setCategory = (slug: string) => update({ category: slug === "All" ? "" : slug });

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
    } else if (sort === "price" || sort === "price-desc" || sort === "rating") {
      const field = sort === "rating" ? "rating" : "price";
      list.sort((a, b) => {
        const x = a.marketData?.[field];
        const y = b.marketData?.[field];
        if (x == null || y == null) return Number(x == null) - Number(y == null);
        return sort === "price" ? x - y : y - x;
      });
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
            onChange={(event) => update({ q: event.target.value }, true)}
            placeholder="Filter by name, material, or use…"
            className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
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
            onChange={(event) => update({ sort: event.target.value === "featured" ? "" : event.target.value })}
            className="field-select w-auto min-w-[9rem] rounded-full py-2 text-xs"
          >
            <option value="featured">Featured first</option>
            <option value="recent">Recently updated</option>
            <option value="name">A → Z</option>
            {hasPrice && <option value="price">Price · low to high</option>}
            {hasPrice && <option value="price-desc">Price · high to low</option>}
            {hasRating && <option value="rating">Highest rated</option>}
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
          <span className="text-[0.65rem]">{products.length}</span>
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
            <span className="text-[0.65rem]">{item.count}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((product, index) => (
          <div key={product.slug}>
            <ProductCard priority={index === 0} product={product} demoMode={demoMode} />
            <MarketData data={product.marketData} />
          </div>
          ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state mt-4">
          <p className="font-display text-xl text-ink">No pieces match that filter.</p>
          <p>Try a broader term or reset the category.</p>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              update({ q: "", category: "", sort: "" });
            }}
          >
            Reset filters
          </button>
        </div>
      ) : null}
    </div>
  );
}
