"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CloseIcon, SearchIcon } from "@/components/ui/icons";
import type { NavCategory } from "@/lib/site";

interface SearchResult {
  slug: string;
  name: string;
  brand: string | null;
  category: string;
  image: string;
  imageStatus: string;
}

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
  categories: NavCategory[];
}

export function trapTab(event: React.KeyboardEvent<HTMLElement>) {
  if (event.key !== "Tab") return;
  const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
    'button:not([disabled]), input:not([disabled]), a[href], [tabindex="0"]',
  )).filter(el => el.tabIndex >= 0 && el.getClientRects().length);
  const first = controls[0];
  const last = controls.at(-1);
  if (first && last && document.activeElement === (event.shiftKey ? first : last)) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
}

export function SearchDialog({ open, onClose, categories }: SearchDialogProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = original;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}&limit=8`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Search unavailable");
        const payload = (await response.json()) as { results?: SearchResult[] };
        setResults(payload.results ?? []);
        setActiveIndex(0);
      } catch (caught) {
        if ((caught as Error).name !== "AbortError") {
          setError("Search is temporarily unavailable. Try a category instead.");
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, open]);

  const navigate = useCallback(
    (href: string) => {
      onClose();
      router.push(href);
    },
    [onClose, router],
  );

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    trapTab(event);
    if (event.target !== inputRef.current) return;
    if (results.length === 0) {
      if (event.key === "Enter" && query.trim().length >= 2) {
        event.preventDefault();
        navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const result = results[activeIndex];
      if (result) navigate(`/products/${result.slug}`);
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="search-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[90] flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search Trestify"
            initial={{ opacity: 0, y: -12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
            onKeyDown={onKeyDown}
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <SearchIcon className="h-5 w-5 shrink-0 text-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products, categories, materials…"
                aria-label="Search query"
                className="w-full bg-transparent text-[0.95rem] text-ink outline-none placeholder:text-muted/70"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="icon-button h-8 w-8 shrink-0"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {loading ? (
                <p className="px-3 py-6 text-center text-sm text-muted">Searching the edit…</p>
              ) : null}

              {!loading && error ? (
                <p className="px-3 py-6 text-center text-sm text-muted">{error}</p>
              ) : null}

              {!loading && !error && query.trim().length >= 2 && results.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted">
                  Nothing matched “{query.trim()}”. Try a broader term.
                </p>
              ) : null}

              {!loading && results.length > 0 ? (
                <ul aria-label="Search results">
                  {results.map((result, index) => (
                    <li key={result.slug}>
                      <button
                        type="button"
                        onClick={() => navigate(`/products/${result.slug}`)}
                        onMouseEnter={() => setActiveIndex(index)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                          index === activeIndex ? "bg-accent-soft" : "hover:bg-accent-soft/60"
                        }`}
                      >
                        <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-line bg-elevated">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={result.image}
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-ink">
                            {result.name}
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {result.brand ? `${result.brand} · ` : ""}
                            {result.category}
                          </span>
                        </span>
                        <span className="shrink-0 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-muted">
                          {result.imageStatus === "demo" ? "Demo" : "View"}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}

              {query.trim().length < 2 ? (
                <div className="px-2 py-2">
                  <p className="px-2 pb-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted">
                    Browse by room
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {categories.map((category) => (
                      <Link
                        key={category.slug}
                        href={`/category/${category.slug}`}
                        onClick={onClose}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-accent-soft"
                      >
                        <span
                          aria-hidden="true"
                          className="h-6 w-6 rounded-full border border-line"
                          style={{ background: category.accent }}
                        />
                        <span className="text-sm font-medium text-ink">{category.name}</span>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-3 border-t border-line px-3 pt-3 text-xs text-muted">
                    <Link href="/products" onClick={onClose} className="link-accent">
                      All products
                    </Link>
                    <Link href="/best" onClick={onClose} className="link-accent">
                      Buying guides
                    </Link>
                    <Link href="/search" onClick={onClose} className="link-accent">
                      Full search
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2 text-[0.68rem] text-muted">
              <span className="flex items-center gap-2">
                <kbd className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono">↑</kbd>
                <kbd className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono">↓</kbd>
                to move
                <kbd className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono">↵</kbd>
                to open
              </span>
              <span>
                <kbd className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono">esc</kbd>{" "}
                to close
              </span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
