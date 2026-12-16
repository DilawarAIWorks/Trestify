/**
 * Server-only environment helpers. Never import this module from a client
 * component: it reads private deployment configuration.
 */

export function isDemoMode(): boolean {
  const value = process.env.DEMO_MODE;
  if (value === undefined) return process.env.NODE_ENV !== "production";
  return !["false", "0", "no", "off"].includes(value.toLowerCase());
}

export { getSiteUrl, absoluteUrl } from "./origin";

export function getEditor() {
  const name = process.env.EDITOR_NAME?.trim();
  return {
    name: name || getSiteName() + " Editorial",
    location: name && process.env.EDITOR_LOCATION,
    photo: name && /^\/[\w/-]+\.(webp|png|jpe?g)$/i.test(process.env.EDITOR_PHOTO || "")
      ? process.env.EDITOR_PHOTO : undefined,
    type: name ? "Person" : "Organization",
  };
}

export function getSiteName(): string {
  return process.env.NEXT_PUBLIC_SITE_NAME || "Trestify";
}

export function getContactEmail(): string {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();
  return email && !email.endsWith(".example") ? email : "";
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
