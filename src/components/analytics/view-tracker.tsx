"use client";

import { useEffect, useState } from "react";
import { readConsent, EVENT_NAME } from "./google-analytics";

/**
 * Records one anonymous product-page view per browser session, per product.
 * The API hashes IP + UA with a daily-rotating secret and stores no raw values.
 */
export function ViewTracker({ slug }: { slug: string }) {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const update = () => setAllowed(readConsent() === "granted");
    update();
    window.addEventListener(EVENT_NAME, update);
    return () => window.removeEventListener(EVENT_NAME, update);
  }, []);

  useEffect(() => {
    if (!allowed) return;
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
  }, [slug, allowed]);

  return null;
}
