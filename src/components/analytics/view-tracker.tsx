"use client";

import { useEffect } from "react";

/**
 * Records one anonymous product-page view per browser session, per product.
 * The API hashes IP + UA with a daily-rotating secret and stores no raw values.
 */
export function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `trestify.view.${slug}`;
    try {
      if (window.sessionStorage.getItem(key)) return;
    } catch {
      // Session storage can be unavailable; a duplicate view is harmless.
    }
    const controller = new AbortController();
    fetch("/api/track/view", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
      signal: controller.signal,
      keepalive: true,
    })
      .then(() => {
        try {
          window.sessionStorage.setItem(key, "1");
        } catch {
          // ignore
        }
      })
      .catch(() => {
        // Analytics must never break the page.
      });
    return () => controller.abort();
  }, [slug]);

  return null;
}
