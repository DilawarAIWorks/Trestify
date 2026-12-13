import type { StoreAdapter } from "@/lib/db/types";
import { getD1Binding } from "@/lib/cloudflare";
import { D1Store } from "@/lib/db/d1-store";

import { isDemoMode } from "@/lib/env";

let cachedAdapter: StoreAdapter | null = null;

/**
 * Returns the active storage adapter:
 * - Cloudflare D1 when the DB binding is available.
 * - A local JSON file under .data/ for next dev / next build.
 */
export async function getStore(): Promise<StoreAdapter> {
  if (cachedAdapter) return cachedAdapter;

  const d1 = await getD1Binding();
  if (d1) {
    cachedAdapter = new D1Store(d1);
    return cachedAdapter;
  }

  if (process.env.VERCEL && !isDemoMode()) {
    const { getVercelStore } = await import("./vercel-store");
    return getVercelStore();
  }

  const { LocalStore } = await import("@/lib/db/local-store");
  cachedAdapter = new LocalStore();
  return cachedAdapter;
}

/** Test-only hook to clear the module-level adapter cache. */
export function resetStoreCache(): void {
  cachedAdapter = null;
}

export type { StoreAdapter } from "@/lib/db/types";
export { D1Store } from "@/lib/db/d1-store";
