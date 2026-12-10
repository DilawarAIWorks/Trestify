import type { CloudflareEnvLike } from "@/lib/db/types";

/**
 * Resolves Cloudflare bindings through the OpenNext context. Returns null in
 * plain `next dev` / `next start`, where the local JSON adapter and local demo
 * fixtures are used instead.
 *
 * Use the synchronous context accessor only. The `{ async: true }` variant
 * starts a local Wrangler/workerd proxy on Node, which can crash `next start`
 * with SQLITE_BUSY; the production Worker exposes the bindings synchronously.
 */
export async function getCloudflareEnv(): Promise<CloudflareEnvLike | null> {
  try {
    const mod = (await import("@opennextjs/cloudflare")) as unknown as {
      getCloudflareContext?: (options?: {
        async?: boolean;
      }) => Promise<{ env?: CloudflareEnvLike }> | { env?: CloudflareEnvLike };
    };
    if (typeof mod.getCloudflareContext !== "function") return null;
    const context = await Promise.resolve(mod.getCloudflareContext());
    return context?.env ?? null;
  } catch {
    return null;
  }
}

export async function getD1Binding() {
  const env = await getCloudflareEnv();
  return env?.DB ?? null;
}

export async function getImagesBucket() {
  const env = await getCloudflareEnv();
  return env?.IMAGES ?? null;
}
