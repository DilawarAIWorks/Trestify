"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/ui/logo";
import { SearchDialog, trapTab } from "@/components/layout/search-dialog";
import {
  ArrowUpRightIcon,
  ChevronDownIcon,
  CloseIcon,
  MenuIcon,
  SearchIcon,
} from "@/components/ui/icons";
import { NAV_LINKS, SITE_DISCLOSURE, type NavCategory } from "@/lib/site";

interface SiteHeaderProps {
  categories: NavCategory[];
}

export function SiteHeader({ categories }: SiteHeaderProps) {
  const pathname = usePathname();
  const [shopOpen, setShopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shopRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setShopOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const trigger = menuTrigger.current;
    menuRef.current?.querySelector("button")?.focus();
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
      trigger?.focus({ preventScroll: true });
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (searchOpen) return;
      if (mobileOpen) {
        if (event.key === "Escape") setMobileOpen(false);
        return;
      }
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "/" && !typing) {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "Escape") {
        if (shopOpen && shopRef.current?.contains(target)) {
          shopRef.current.querySelector("button")?.focus();
        }
        setShopOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, searchOpen, shopOpen]);

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!shopRef.current) return;
      if (!shopRef.current.contains(event.target as Node)) setShopOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    return () => document.removeEventListener("mousedown", onPointer);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  const isCategoryPage = pathname.startsWith("/category");

  const openShop = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setShopOpen(true);
  };

  const scheduleCloseShop = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setShopOpen(false), 160);
  };

  return (
    <>
      <header className="nav-shell" data-scrolled={scrolled ? "true" : "false"}>
        <div className="container-page flex h-[4.25rem] items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <Logo />
            <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
              <div
                ref={shopRef}
                className="relative"
                onMouseEnter={openShop}
                onMouseLeave={scheduleCloseShop}
              >
                <button
                  type="button"
                  aria-expanded={shopOpen}
                  aria-haspopup="true"
                  onClick={() => setShopOpen((open) => !open)}
                  className="nav-link flex items-center gap-1"
                  data-active={isCategoryPage ? "true" : "false"}
                >
                  Shop
                  <ChevronDownIcon
                    className={`h-3.5 w-3.5 transition-transform ${shopOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence>
                  {shopOpen ? (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.995 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="nav-panel absolute left-0 top-[calc(100%+0.9rem)] w-[34rem] overflow-hidden p-2"
                    >
                      <div className="grid grid-cols-2 gap-1.5">
                        {categories.map((category) => (
                          <Link
                            key={category.slug}
                            href={`/category/${category.slug}`}
                            className="group flex flex-col gap-2 rounded-xl p-3 transition-colors hover:bg-accent-soft"
                          >
                            <span className="flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className="h-3 w-3 rounded-full border border-line"
                                style={{ background: category.accent }}
                              />
                              <span className="text-sm font-semibold text-ink">
                                {category.name}
                              </span>
                              <ArrowUpRightIcon className="ml-auto h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                            </span>
                            <span className="text-xs leading-relaxed text-muted">
                              {category.navDescription}
                            </span>
                          </Link>
                        ))}
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-3 border-t border-line px-3 py-2.5">
                        <span className="text-[0.7rem] text-muted">
                          New shelves appear automatically from the sheet.
                        </span>
                        <Link
                          href="/products"
                          className="link-accent whitespace-nowrap text-xs"
                          onClick={() => setShopOpen(false)}
                        >
                          View the full edit
                        </Link>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>

              {NAV_LINKS.map((link) => {
                const active =
                  pathname === link.href ||
                  (link.href !== "/" && pathname.startsWith(`${link.href}/`));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="nav-link"
                    data-active={active ? "true" : "false"}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted transition-colors hover:border-ink hover:text-ink sm:flex"
              aria-label="Open search"
            >
              <SearchIcon className="h-3.5 w-3.5" />
              <span>Search</span>
              <kbd className="ml-1 rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[0.6rem]">
                ⌘K
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="icon-button sm:hidden"
              aria-label="Open search"
            >
              <SearchIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="icon-button lg:hidden"
              ref={menuTrigger}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <MenuIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        categories={categories}
      />

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[80] bg-black/40 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.nav
              ref={menuRef}
              onKeyDown={trapTab}
              aria-label="Mobile navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-0 top-0 flex h-full w-[min(22rem,88vw)] flex-col bg-surface shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <Logo size="sm" />
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-6">
                <p className="kicker-plain mb-3">Shop by category</p>
                <ul className="space-y-1">
                  {categories.map((category) => (
                    <li key={category.slug}>
                      <Link
                        href={`/category/${category.slug}`}
                        className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-accent-soft"
                        onClick={() => setMobileOpen(false)}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ background: category.accent }}
                          />
                          <span className="text-[0.95rem] font-medium text-ink">
                            {category.name}
                          </span>
                        </span>
                        <ArrowUpRightIcon className="h-4 w-4 text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>

                <p className="kicker-plain mb-3 mt-8">Explore</p>
                <ul className="space-y-1">
                  {NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="block rounded-xl px-3 py-3 text-[0.95rem] font-medium text-ink transition-colors hover:bg-accent-soft"
                        onClick={() => setMobileOpen(false)}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 border-t border-line pt-5">
                  <p className="text-xs leading-relaxed text-muted">
                    {SITE_DISCLOSURE}
                  </p>
                </div>
              </div>
              <div className="border-t border-line p-5">
                <Link
                  href="/products"
                  className="btn btn-primary btn-block"
                  onClick={() => setMobileOpen(false)}
                >
                  Browse the full edit
                </Link>
              </div>
            </motion.nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
