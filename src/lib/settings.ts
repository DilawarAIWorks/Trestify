import "server-only";
import type { PromotionalProperty, StoredSettings } from "@/types/analytics";
import { getStore } from "@/lib/db";
import {
  getAmazonTag,
  getContactEmail,
  getGaMeasurementId,
  getSiteName,
  getSiteUrl,
  isDemoMode,
} from "@/lib/env";

function defaultProperty(): PromotionalProperty {
  return {
    id: "primary-website",
    name: `${getSiteName()} website`,
    url: getSiteUrl(),
    notes: "Primary website property. Update this URL after the production domain is connected.",
  };
}

export function defaultSettings(): StoredSettings {
  return {
    siteName: getSiteName(),
    ga4MeasurementId: getGaMeasurementId(),
    analyticsEnabled: true,
    retentionDays: 365,
    amazonTag: getAmazonTag(),
    promotionalProperties: [defaultProperty()],
    privacyContactEmail: getContactEmail(),
  };
}

function parseProperties(value: string | undefined): PromotionalProperty[] {
  if (!value) return [defaultProperty()];
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed)) return [defaultProperty()];
    const properties = parsed
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
      .map((item) => ({
        id: String(item.id ?? crypto.randomUUID()),
        name: String(item.name ?? "Untitled property"),
        url: String(item.url ?? ""),
        notes: String(item.notes ?? ""),
      }))
      .filter((item) => item.url.length > 0);
    return properties.length > 0 ? properties : [defaultProperty()];
  } catch {
    return [defaultProperty()];
  }
}

export function parseStoredSettings(raw: Record<string, string>): StoredSettings {
  const defaults = defaultSettings();
  return {
    siteName: raw.siteName || defaults.siteName,
    ga4MeasurementId:
      raw.ga4MeasurementId !== undefined ? raw.ga4MeasurementId : defaults.ga4MeasurementId,
    analyticsEnabled:
      raw.analyticsEnabled !== undefined
        ? raw.analyticsEnabled === "true"
        : defaults.analyticsEnabled,
    retentionDays:
      raw.retentionDays !== undefined
        ? Math.min(730, Math.max(7, Number(raw.retentionDays) || defaults.retentionDays))
        : defaults.retentionDays,
    amazonTag: raw.amazonTag || defaults.amazonTag,
    promotionalProperties: parseProperties(raw.promotionalProperties),
    privacyContactEmail: raw.privacyContactEmail || defaults.privacyContactEmail,
  };
}

export async function getStoredSettings(): Promise<StoredSettings> {
  try {
    const store = await getStore();
    return parseStoredSettings(await store.getSettings());
  } catch (error) {
    console.error("[trestify] settings read failed", error);
    return defaultSettings();
  }
}

export async function saveStoredSettings(
  patch: Partial<StoredSettings>,
): Promise<StoredSettings> {
  const store = await getStore();
  const current = parseStoredSettings(await store.getSettings());
  const next: StoredSettings = { ...current, ...patch };
  await store.setSettings({
    siteName: next.siteName,
    ga4MeasurementId: next.ga4MeasurementId,
    analyticsEnabled: String(next.analyticsEnabled),
    retentionDays: String(next.retentionDays),
    amazonTag: next.amazonTag,
    promotionalProperties: JSON.stringify(next.promotionalProperties),
    privacyContactEmail: next.privacyContactEmail,
  });
  return next;
}

/** Settings that are safe to expose to the browser. */
export interface PublicConfig {
  siteName: string;
  ga4MeasurementId: string;
  analyticsEnabled: boolean;
  demoMode: boolean;
}

export async function getPublicConfig(): Promise<PublicConfig> {
  const settings = await getStoredSettings();
  return {
    siteName: settings.siteName,
    ga4MeasurementId: settings.ga4MeasurementId,
    analyticsEnabled: settings.analyticsEnabled,
    demoMode: isDemoMode(),
  };
}
