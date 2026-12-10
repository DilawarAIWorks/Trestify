"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Product } from "@/types/product";
import { SearchIcon, ExternalIcon, TagIcon } from "@/components/ui/icons";
import { formatDate, formatNumber, truncate } from "@/lib/utils";

interface AdminProductsTableProps {
  products: Product[];
}

type StatusFilter = "all" | "published" | "unpublished" | "missing-image";

export function AdminProductsTable({ products }: AdminProductsTableProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState<StatusFilter>("all");

  const categories = useMemo(() => {
    const set = new Set(products.map((product) => product.category));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [products]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return products.filter((product) => {
      if (category !== "All" && product.category !== category) return false;
      if (status === "published" && !product.published) return false;
      if (status === "unpublished" && product.published) return false;
      if (status === "missing-image" && product.imageStatus !== "missing") return false;
      if (!needle) return true;
      return [product.name, product.brand ?? "", product.category, product.subcategory ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [products, query, category, status]);

  return (
    <div>
      <div className="mb-3 flex flex-col gap-2 md:flex-row md:items-center">
        <label className="flex flex-1 items-center gap-2 rounded-lg border border-[var(--admin-line)] bg-[var(--admin-panel)] px-3 py-2">
          <SearchIcon className="h-4 w-4 shrink-0 text-[var(--admin-muted)]" />
          <span className="sr-only">Search products</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, brand, or subcategory…"
            className="w-full bg-transparent text-sm text-[var(--admin-ink)] outline-none placeholder:text-[var(--admin-muted)]/70"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-lg border border-[var(--admin-line)] bg-[var(--admin-panel)] px-2.5 py-2 text-xs text-[var(--admin-ink)] outline-none"
          >
            <option value="All">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => setStatus(event.target.value as StatusFilter)}
            className="rounded-lg border border-[var(--admin-line)] bg-[var(--admin-panel)] px-2.5 py-2 text-xs text-[var(--admin-ink)] outline-none"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="unpublished">Unpublished</option>
            <option value="missing-image">Missing image</option>
          </select>
          <span className="admin-chip">
            {formatNumber(filtered.length)} of {formatNumber(products.length)}
          </span>
        </div>
      </div>

      <div className="admin-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Status</th>
                <th>Image</th>
                <th>Updated</th>
                <th>Source</th>
                <th className="text-right">Open</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => (
                <tr key={product.slug}>
                  <td>
                    <div className="flex items-center gap-2.5">
                      <span className="h-9 w-9 shrink-0 overflow-hidden rounded-md border border-[var(--admin-line)] bg-[#f2ece1]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.image}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 font-medium text-[var(--admin-ink)]">
                          {truncate(product.name, 44)}
                          {product.featured ? (
                            <TagIcon className="h-3 w-3 text-[var(--admin-accent)]" />
                          ) : null}
                        </p>
                        <p className="text-[0.65rem] text-[var(--admin-muted)]">
                          {product.brand ?? "Independent"} · /{product.slug}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="text-[0.78rem]">{product.category}</span>
                    {product.subcategory ? (
                      <span className="block text-[0.65rem] text-[var(--admin-muted)]">
                        {product.subcategory}
                      </span>
                    ) : null}
                  </td>
                  <td>
                    <span
                      className="admin-chip"
                      data-active={product.published ? "true" : "false"}
                    >
                      {product.published ? "Published" : "Hidden"}
                    </span>
                  </td>
                  <td>
                    <span
                      className="admin-chip capitalize"
                      style={
                        product.imageStatus === "missing"
                          ? { borderColor: "rgba(194,65,12,.35)", color: "#8a3a12" }
                          : undefined
                      }
                    >
                      {product.imageStatus}
                    </span>
                  </td>
                  <td className="whitespace-nowrap text-[0.72rem] text-[var(--admin-muted)]">
                    {formatDate(product.lastUpdated, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>
                  <td className="text-[0.72rem] capitalize text-[var(--admin-muted)]">
                    {product.source}
                  </td>
                  <td className="text-right">
                    <Link
                      href={`/products/${product.slug}`}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-[var(--admin-accent)]"
                    >
                      View
                      <ExternalIcon className="h-3 w-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 ? (
          <p className="p-6 text-center text-xs text-[var(--admin-muted)]">
            No products match those filters.
          </p>
        ) : null}
      </div>
    </div>
  );
}
