export type DeviceType = "desktop" | "mobile" | "tablet" | "unknown";

export type DatePreset = "today" | "7d" | "30d" | "90d" | "custom";

export interface DateRange {
  preset: DatePreset;
  from: string;
  to: string;
  days: number;
  label: string;
}

export interface ClickEvent {
  id: string;
  productId: string;
  slug: string;
  category: string;
  createdAt: string;
  country: string | null;
  region: string | null;
  city: string | null;
  deviceType: DeviceType;
  referrerDomain: string | null;
  sessionHash: string | null;
  isDemo: boolean;
}

export interface ViewEvent {
  id: string;
  productId: string;
  slug: string;
  category: string;
  createdAt: string;
  country: string | null;
  deviceType: DeviceType;
  sessionHash: string | null;
  isDemo: boolean;
}

export type SyncStatus = "running" | "success" | "partial" | "failed";

export interface SyncDiagnostic {
  type:
    | "missing_image"
    | "invalid_affiliate_url"
    | "invalid_row"
    | "duplicate_slug"
    | "unpublished"
    | "info";
  message: string;
  productName?: string;
  rowNumber?: number;
}

export interface SyncRun {
  id: string;
  startedAt: string;
  finishedAt: string | null;
  status: SyncStatus;
  source: "google" | "demo" | "manual";
  fetched: number;
  created: number;
  updated: number;
  unpublished: number;
  skipped: number;
  errors: string[];
  diagnostics: SyncDiagnostic[];
}

export interface DailyPoint {
  date: string;
  views: number;
  clicks: number;
}

export interface ProductPerformance {
  slug: string;
  name: string;
  category: string;
  views: number;
  clicks: number;
  ctr: number;
  lowClick: boolean;
}

export interface CategoryPerformance {
  category: string;
  slug: string;
  views: number;
  clicks: number;
  ctr: number;
}

export interface CountryPerformance {
  country: string;
  views: number;
  clicks: number;
}

export interface CityPerformance {
  city: string;
  country: string;
  clicks: number;
}

export interface DevicePerformance {
  device: string;
  clicks: number;
}

export interface ReferrerPerformance {
  domain: string;
  clicks: number;
}

export interface AnalyticsSummary {
  from: string;
  to: string;
  days: number;
  label: string;
  totalViews: number;
  totalClicks: number;
  ctr: number;
  uniqueSessions: number;
  daily: DailyPoint[];
  products: ProductPerformance[];
  categories: CategoryPerformance[];
  countries: CountryPerformance[];
  cities: CityPerformance[];
  devices: DevicePerformance[];
  referrers: ReferrerPerformance[];
  isDemoData: boolean;
  hasData: boolean;
}

export interface Ga4Overview {
  configured: boolean;
  error?: string;
  totals?: {
    activeUsers: number;
    sessions: number;
    screenPageViews: number;
    newUsers: number;
  };
  sources?: { source: string; sessions: number }[];
  devices?: { device: string; activeUsers: number }[];
  landingPages?: { page: string; views: number }[];
}

export interface PromotionalProperty {
  id: string;
  name: string;
  url: string;
  notes: string;
}

export interface StoredSettings {
  siteName: string;
  ga4MeasurementId: string;
  analyticsEnabled: boolean;
  retentionDays: number;
  amazonTag: string;
  promotionalProperties: PromotionalProperty[];
  privacyContactEmail: string;
}
