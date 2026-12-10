import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/login-form";
import { ShaderBackdrop } from "@/components/visual/shader-backdrop";
import { Logo } from "@/components/ui/logo";
import { THEMES } from "@/lib/themes/registry";
import { isDemoMode } from "@/lib/env";

export const metadata: Metadata = {
  title: "Admin sign-in",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const rawNext = Array.isArray(params.next) ? params.next[0] : params.next;
  const next =
    rawNext && rawNext.startsWith("/admin") && !rawNext.startsWith("/admin/login")
      ? rawNext
      : "/admin";
  const theme = THEMES.global;

  return (
    <div className="grid min-h-screen bg-bg text-ink lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden overflow-hidden lg:block">
        <ShaderBackdrop
          variant={theme.shader.variant}
          base={theme.shader.base}
          colors={theme.shader.colors}
        />
        <div className="relative z-10 flex h-full flex-col justify-between p-10">
          <Logo />
          <div className="max-w-md">
            <p className="kicker">Private console</p>
            <h1 className="display-lg mt-4">
              The editorial business, in one quiet room.
            </h1>
            <p className="body-copy mt-4">
              Sync the catalogue, inspect outbound interest, audit compliance,
              and read the catalogue&apos;s SEO health. No reader accounts, no
              public analytics, no sales claims.
            </p>
          </div>
          <p className="text-xs text-muted">
            Outbound clicks are an interest signal. Amazon reports purchases.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <Logo />
          </div>
          <p className="kicker mt-8 lg:mt-0">Admin access</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em]">
            Sign in to Trestify.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            This console is for the site owner. The session is a signed,
            HTTP-only cookie and expires after eight hours.
          </p>

          <div className="mt-7">
            <LoginForm next={next} demoMode={isDemoMode()} />
          </div>

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-5 text-xs text-muted">
            <Link href="/" className="footer-link">
              ← Back to the site
            </Link>
            <Link href="/privacy-policy" className="footer-link">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
