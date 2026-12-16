export const productionOrigin = "https://trestify-store.vercel.app";

export function getSiteUrl(): string {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || productionOrigin);
    // A developer machine or a Vercel preview must never become canonical.
    if (url.protocol === "https:" && !url.port && !url.username && !url.password &&
        /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(url.hostname) &&
        !/\.(localhost|local|test|example|invalid|internal|vercel\.app)$/i.test(url.hostname)) {
      return url.origin;
    }
  } catch { /* fall back to the production deployment */ }
  return productionOrigin;
}

export function absoluteUrl(path: string): string {
  return getSiteUrl() + "/" + path.replace(/^\/+/, "");
}
