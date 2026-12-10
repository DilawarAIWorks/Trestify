"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRightIcon,
  BoxIcon,
  ChartIcon,
  CloseIcon,
  GaugeIcon,
  GlobeIcon,
  LayersIcon,
  MenuIcon,
  SearchIcon,
  SettingsIcon,
  SheetIcon,
  ShieldIcon,
} from "@/components/ui/icons";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Catalogue",
    items: [
      { href: "/admin", label: "Overview", icon: ChartIcon },
      { href: "/admin/products", label: "Products", icon: BoxIcon },
      { href: "/admin/categories", label: "Categories & Themes", icon: LayersIcon },
      { href: "/admin/sync", label: "Sheet Sync", icon: SheetIcon },
    ],
  },
  {
    label: "Audience",
    items: [
      { href: "/admin/visitors", label: "Visitor Analytics", icon: GaugeIcon },
      { href: "/admin/geo", label: "Geographic Analytics", icon: GlobeIcon },
      { href: "/admin/performance", label: "Product Performance", icon: ChartIcon },
    ],
  },
  {
    label: "Governance",
    items: [
      { href: "/admin/seo", label: "SEO Manager", icon: SearchIcon },
      { href: "/admin/compliance", label: "Amazon Compliance", icon: ShieldIcon },
      { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
    ],
  },
];

function SidebarContents({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  async function signOut() {
    setSigningOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }

  return (
    <>
      <div className="admin-sidebar-brand">
        <Link href="/admin" className="admin-brand-mark" onClick={onNavigate}>
          <span>Trestify</span>
          <span aria-hidden="true" />
        </Link>
        <span className="rounded-full border border-white/15 px-2 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-[#a8a49b]">
          Console
        </span>
      </div>

      <nav aria-label="Admin sections" className="flex flex-col gap-4">
        {GROUPS.map((group) => (
          <div key={group.label}>
            <p className="admin-nav-label">{group.label}</p>
            <div className="admin-nav mt-2">
              {group.items.map((item) => {
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="admin-nav-link"
                    data-active={active ? "true" : "false"}
                    onClick={onNavigate}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <Link
          href="/"
          className="mb-3 flex items-center justify-between rounded-md px-2 py-1.5 text-[#c9c5bc] transition-colors hover:bg-white/5 hover:text-white"
        >
          View public site
          <ArrowUpRightIcon className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={signOut}
          disabled={signingOut}
          className="w-full rounded-md border border-white/10 px-2 py-1.5 text-left text-[0.72rem] text-[#a8a49b] transition-colors hover:border-white/25 hover:text-white disabled:opacity-60"
        >
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
        <p className="mt-3 px-1 text-[0.6rem] leading-relaxed text-[#6f6c64]">
          Outbound clicks are interest signals. Amazon reports purchases.
        </p>
      </div>
    </>
  );
}

export function AdminChrome({
  children,
  demoMode,
}: {
  children: React.ReactNode;
  demoMode: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar hidden lg:flex">
        <SidebarContents />
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              className="admin-drawer-toggle"
              aria-label="Open admin menu"
              onClick={() => setOpen(true)}
            >
              <MenuIcon className="h-4 w-4" />
            </button>
            <div>
              <p className="admin-eyebrow">Private workspace</p>
              <p className="text-sm font-semibold text-[var(--admin-ink)]">
                Trestify editorial business
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {demoMode ? (
              <span className="admin-chip border-amber-500/40 bg-amber-500/10 text-amber-800">
                Demo mode
              </span>
            ) : null}
            <Link href="/" className="admin-chip transition-colors hover:text-[var(--admin-ink)]">
              Public site
              <ArrowUpRightIcon className="h-3 w-3" />
            </Link>
          </div>
        </header>
        <main className="admin-content">{children}</main>
      </div>

      {open ? (
        <div className="admin-drawer lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="admin-drawer-panel admin-sidebar">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close admin menu"
                className="rounded-md p-1.5 text-[#a8a49b] hover:bg-white/10 hover:text-white"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
            <SidebarContents onNavigate={() => setOpen(false)} />
          </div>
          <button
            type="button"
            className="admin-drawer-scrim"
            aria-label="Close admin menu"
            onClick={() => setOpen(false)}
          />
        </div>
      ) : null}
    </div>
  );
}
