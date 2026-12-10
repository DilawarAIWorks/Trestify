import type { DeviceType } from "@/types/analytics";
import { safeHostname } from "@/lib/utils";

export interface EdgeGeo {
  country: string | null;
  region: string | null;
  city: string | null;
}

const COUNTRY_CODE = /^[A-Z]{2}$/;
const INVALID_COUNTRIES = new Set(["XX", "T1", "A1", "A2", "O1"]);

function cleanHeader(value: string | null, maxLength: number): string | null {
  if (!value) return null;
  const cleaned = value
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim()
    .slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Reads Cloudflare's native edge geography. No third-party lookup service is
 * involved and no raw IP is ever read or stored.
 */
export function getEdgeGeo(headers: Headers): EdgeGeo {
  const rawCountry = cleanHeader(headers.get("cf-ipcountry"), 8)?.toUpperCase() ?? null;
  const country =
    rawCountry && COUNTRY_CODE.test(rawCountry) && !INVALID_COUNTRIES.has(rawCountry)
      ? rawCountry
      : null;
  return {
    country,
    region: cleanHeader(headers.get("cf-region"), 80),
    city: cleanHeader(headers.get("cf-ipcity"), 80),
  };
}

export function getDeviceType(userAgent: string | null): DeviceType {
  if (!userAgent) return "unknown";
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return "tablet";
  if (/mobi|iphone|ipod|android.*mobile|windows phone/.test(ua)) return "mobile";
  if (/windows|macintosh|linux|x11/.test(ua)) return "desktop";
  return "unknown";
}

const BOT_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|embedly|quora link preview|pinterestbot|google-inspectiontool|headlesschrome|bytespider|ccbot|petalbot|semrush|ahrefs|mj12bot|dotbot|uptime|pingdom|statuscake/i;

export function isBotUserAgent(userAgent: string | null): boolean {
  if (!userAgent) return true;
  return BOT_PATTERN.test(userAgent);
}

export function getReferrerDomain(referrer: string | null): string | null {
  const hostname = safeHostname(referrer);
  return hostname ?? null;
}

export function getCountryName(code: string | null): string {
  if (!code) return "Unknown";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code;
  } catch {
    return code;
  }
}

export function formatCountry(code: string | null): string {
  const name = getCountryName(code);
  return code ? `${name} (${code})` : name;
}
