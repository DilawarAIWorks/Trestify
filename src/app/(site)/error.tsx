"use client";

import Link from "next/link";
import { useEffect } from "react";
import { RefreshIcon, ArrowRightIcon } from "@/components/ui/icons";

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[trestify] page error", error);
  }, [error]);

  return (
    <section className="section-tight">
      <div className="container-prose py-16 text-center">
        <p className="kicker justify-center">Something went wrong</p>
        <h1 className="display-lg mt-4">This page could not be assembled.</h1>
        <p className="body-copy mx-auto mt-4 max-w-lg">
          The catalogue is still available. Try loading this page again, or head
          back to the edit.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            <RefreshIcon className="h-4 w-4" />
            Try again
          </button>
          <Link href="/products" className="btn btn-ghost">
            Browse the catalogue
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>
        {error.digest ? (
          <p className="mono-note mt-6">Reference: {error.digest}</p>
        ) : null}
      </div>
    </section>
  );
}
