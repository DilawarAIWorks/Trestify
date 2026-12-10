import Link from "next/link";
import type { Metadata } from "next";
import { Logo } from "@/components/ui/logo";
import { ArrowRightIcon } from "@/components/ui/icons";
import { SITE_DISCLOSURE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function NotFound() {
  return (
    <div className="theme-scope flex min-h-screen flex-col bg-bg text-ink" data-theme="global">
      <header className="border-b border-line">
        <div className="container-page flex h-[4.4rem] items-center">
          <Logo />
        </div>
      </header>
      <main className="flex flex-1 items-center">
        <div className="container-prose py-20 text-center">
          <p className="mono-note">404</p>
          <h1 className="display-lg mt-4">This shelf is empty.</h1>
          <p className="body-copy mx-auto mt-4 max-w-lg">
            The page may have moved, or the product left the catalogue. The full
            edit is still open.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/products" className="btn btn-primary">
              Browse the edit
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link href="/" className="btn btn-ghost">
              Back to the front page
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-4 text-xs text-muted">
            <Link href="/category/kitchen" className="footer-link">
              Kitchen
            </Link>
            <Link href="/category/electronics" className="footer-link">
              Electronics
            </Link>
            <Link href="/category/home" className="footer-link">
              Home
            </Link>
            <Link href="/category/fitness" className="footer-link">
              Fitness
            </Link>
            <Link href="/best" className="footer-link">
              Buying guides
            </Link>
          </div>
        </div>
      </main>
      <footer className="border-t border-line px-4 py-5 text-center text-[0.68rem] text-muted">
        {SITE_DISCLOSURE}
      </footer>
    </div>
  );
}
