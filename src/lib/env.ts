/**
 * Server-only environment helpers. Never import this module from a client
 * component: it reads private deployment configuration.
 */

export function isDemoMode(): boolean {
  const value = process.env.DEMO_MODE;
  if (value === undefined) return process.env.NODE_ENV !== "production";
  return !["false", "0", "no", "off"].includes(value.toLowerCase());
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL ? "https://trestify-store.vercel.app" : "http://localhost:3000")).replace(/\/$/, "");
}

export function getSiteName(): string {
  return process.env.NEXT_PUBLIC_SITE_NAME || "Trestify";
}

export function getContactEmail(): string {
  return process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@trestify.example";
}

export function getAmazonTag(): string {
  return process.env.AMAZON_ASSOCIATE_TAG || (isDemoMode() ? "trestify-20" : "terestifyai-20");
}

export function getGaMeasurementId(): string {
  return process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";
}

export function getGa4PropertyId(): string {
  return process.env.GA4_PROPERTY_ID || "";
}

export function getAdminSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === "production") {
    // Do not crash the build; fail at session creation/verification time with
    // a clear message. Deployments must set this secret.
    return "";
  }
  return "trestify-local-development-secret-do-not-use-in-production";
}

export function getCronSecret(): string {
  return process.env.CRON_SECRET || "";
}

export function isGoogleConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_JSON ||
      (process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY),
  );
}

export function getGoogleSheetId(): string {
  return process.env.GOOGLE_SHEET_ID || "";
}

export function getGoogleSheetTab(): string {
  return process.env.GOOGLE_SHEET_TAB || "Products";
}

export function getGoogleDriveImagesFolderId(): string {
  return process.env.GOOGLE_DRIVE_IMAGES_FOLDER_ID || "";
}
