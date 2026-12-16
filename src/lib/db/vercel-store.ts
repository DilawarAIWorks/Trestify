import "server-only";
import { unstable_cache, revalidateTag } from "next/cache";
import { cache } from "react";
import { isGoogleConfigured, getGoogleSheetId, getAmazonTag } from "@/lib/env";
import { MemoryStore } from "./memory-store";
import catalogue from "@/lib/data/catalogue.json";
import type { Product } from "@/types/product";

const tag = "trestify-catalogue";

async function fetchCatalogue() {
  const { runSync } = await import("@/lib/sync/engine");
  const store = new MemoryStore();
  const run = await runSync({ source: "google", store });
  if (run.status !== "success") throw new Error("Google catalogue validation failed");
  return { products: await store.listPublishedProducts(), settings: await store.getSettings(), run };
}

function readCatalogue() {
  return unstable_cache(fetchCatalogue, [tag, "named-images-v2", getGoogleSheetId(), getAmazonTag()], {
    tags: [tag], revalidate: 3600,
  })();
}

export async function refreshCatalogue() {
  if (!isGoogleConfigured() || !getGoogleSheetId()) throw new Error("Google catalogue is not configured");
  const { run } = await fetchCatalogue();
  revalidateTag(tag);
  // Next.js applies tag invalidation at the end of the request.
  return run;
}

// Request-local state only. The shared Next cache holds validated products and
// the matching Drive allowlist together, never visitor or admin data.
export const getVercelStore = cache(async () => {
  if (isGoogleConfigured() && getGoogleSheetId()) {
    try {
      const data = await readCatalogue();
      const store = new MemoryStore(data);
      await store.createSyncRun(data.run);
      return store;
    } catch {
      console.error("[trestify] Google unavailable, using bundled catalogue");
    }
  }
  // The bundled snapshot contains verified US destinations. Apply the owner's
  // configured tracking ID without changing the listing or editing 24 URLs.
  const products = (catalogue as Product[]).map(product => {
    const link = new URL(product.affiliateUrl);
    if (link.searchParams.get("tag") === getAmazonTag()) return product;
    link.searchParams.set("tag", getAmazonTag());
    return { ...product, affiliateUrl: link.href };
  });
  return new MemoryStore({ products });
});
