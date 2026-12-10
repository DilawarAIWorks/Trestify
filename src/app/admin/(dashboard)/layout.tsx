import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasAdminSession } from "@/lib/auth/session";
import { isDemoMode } from "@/lib/env";
import { AdminChrome } from "@/components/admin/admin-nav";

export const metadata: Metadata = {
  title: {
    default: "Admin console",
    template: "%s — Trestify Admin",
  },
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The middleware blocks unauthenticated requests first; this check is
  // defense-in-depth and keeps the console safe if the matcher ever changes.
  if (!(await hasAdminSession())) {
    redirect("/admin/login");
  }

  return <AdminChrome demoMode={isDemoMode()}>{children}</AdminChrome>;
}
