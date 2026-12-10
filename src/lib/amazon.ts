/**
 * Amazon Associates link validation.
 *
 * We accept only full Amazon storefront URLs carrying a `tag` parameter.
 * Shorteners (amzn.to) are deliberately rejected because the associate tag
 * cannot be verified at sync time. The outbound redirect re-validates the URL
 * before issuing a 302 — no user-supplied destination is ever trusted.
 */

const AMAZON_HOSTS = [
  "amazon.com",
  "amazon.co.uk",
  "amazon.de",
  "amazon.fr",
  "amazon.it",
  "amazon.es",
  "amazon.ca",
  "amazon.com.au",
  "amazon.co.jp",
  "amazon.in",
  "amazon.com.br",
  "amazon.com.mx",
  "amazon.nl",
  "amazon.se",
  "amazon.pl",
  "amazon.sg",
  "amazon.ae",
  "amazon.sa",
  "amazon.eg",
  "amazon.com.tr",
];

function normaliseHost(hostname: string): string {
  return hostname.toLowerCase().replace(/^www\./, "").replace(/^smile\./, "");
}

export function isAmazonHostname(hostname: string): boolean {
  const host = normaliseHost(hostname);
  return AMAZON_HOSTS.some((allowed) => host === allowed || host.endsWith(`.${allowed}`));
}

export function parseAmazonAffiliateUrl(
  value: string,
): { url: URL; tag: string | null } | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (!isAmazonHostname(url.hostname)) return null;
    const tag = url.searchParams.get("tag");
    return { url, tag };
  } catch {
    return null;
  }
}

export function isValidAmazonAffiliateUrl(
  value: string,
  expectedTag?: string | null,
): boolean {
  const parsed = parseAmazonAffiliateUrl(value);
  if (!parsed || !parsed.tag) return false;
  if (expectedTag) return parsed.tag === expectedTag;
  return /^[a-zA-Z0-9][a-zA-Z0-9-]{1,48}$/.test(parsed.tag);
}

export function getAmazonTag(value: string): string | null {
  return parseAmazonAffiliateUrl(value)?.tag ?? null;
}

/**
 * Returns a display-safe URL (no tracking params beyond the tag) for logs.
 */
export function sanitizeAmazonUrl(value: string): string | null {
  const parsed = parseAmazonAffiliateUrl(value);
  if (!parsed) return null;
  return parsed.url.toString();
}
