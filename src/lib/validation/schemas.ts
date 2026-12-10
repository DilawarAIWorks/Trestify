import { z } from "zod";
import { isValidAmazonAffiliateUrl } from "@/lib/amazon";
import { THEME_IDS } from "@/types/theme";

export const themeIdSchema = z.enum(THEME_IDS);

export const affiliateUrlSchema = z
  .string()
  .trim()
  .min(20, "Affiliate link is too short")
  .max(2048, "Affiliate link is too long")
  .refine((value) => isValidAmazonAffiliateUrl(value), {
    message: "Must be a full Amazon URL containing an associate tag",
  });

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase, hyphenated, ASCII");

/**
 * Normalised Sheet row contract. The Sheets reader maps human column names to
 * these keys; the sync engine validates this shape before anything is cached.
 */
export const sheetProductInputSchema = z.object({
  name: z.string().trim().min(2).max(160),
  imageFilename: z.string().trim().min(1).max(240),
  category: z.string().trim().min(2).max(80),
  affiliateUrl: affiliateUrlSchema,
  description: z.string().trim().min(20).max(2400),
  seoTitle: z.string().trim().min(10).max(90),
  seoDescription: z.string().trim().min(30).max(200),
  keywords: z.array(z.string().trim().min(1)).min(1).max(30),
  published: z.boolean(),
  lastUpdated: z.string().trim().max(64).optional(),
  brand: z.string().trim().max(80).optional(),
  subcategory: z.string().trim().max(80).optional(),
  featured: z.boolean().default(false),
  additionalImages: z.array(z.string().trim().min(1)).default([]),
  themeOverride: themeIdSchema.optional(),
  keyFeatures: z.array(z.string().trim().min(1)).max(20).default([]),
  pros: z.array(z.string().trim().min(1)).max(12).default([]),
  cons: z.array(z.string().trim().min(1)).max(12).default([]),
  slug: slugSchema.optional(),
});

export type SheetProductInput = z.infer<typeof sheetProductInputSchema>;

export const productSchema = z.object({
  id: z.string().min(1),
  slug: slugSchema,
  name: z.string().min(1),
  brand: z.string().nullable(),
  category: z.string().min(1),
  subcategory: z.string().nullable(),
  description: z.string().min(1),
  seoTitle: z.string().min(1),
  seoDescription: z.string().min(1),
  keywords: z.array(z.string()),
  affiliateUrl: z.string().url(),
  image: z.string().min(1),
  imageFileId: z.string().nullable(),
  additionalImages: z.array(z.string()),
  keyFeatures: z.array(z.string()),
  pros: z.array(z.string()),
  cons: z.array(z.string()),
  featured: z.boolean(),
  published: z.boolean(),
  themeOverride: themeIdSchema.nullable(),
  imageStatus: z.enum(["ok", "missing", "demo"]),
  contentHash: z.string().min(1),
  lastUpdated: z.string(),
  syncedAt: z.string(),
  source: z.enum(["google", "demo"]),
});

export const trackViewSchema = z.object({
  slug: z.string().trim().min(1).max(160),
});

export const settingsInputSchema = z.object({
  siteName: z.string().trim().min(1).max(80).optional(),
  ga4MeasurementId: z
    .string()
    .trim()
    .max(40)
    .regex(/^(|G-[A-Z0-9]{4,20})$/, "Expected a GA4 measurement id such as G-XXXXXXX")
    .optional(),
  analyticsEnabled: z.boolean().optional(),
  retentionDays: z.number().int().min(7).max(730).optional(),
  amazonTag: z
    .string()
    .trim()
    .max(60)
    .regex(/^[a-zA-Z0-9-]*$/, "Amazon tags contain letters, numbers, and hyphens")
    .optional(),
  promotionalProperties: z
    .array(
      z.object({
        id: z.string().min(1).max(80),
        name: z.string().trim().min(1).max(120),
        url: z.string().trim().url().max(500),
        notes: z.string().trim().max(300),
      }),
    )
    .max(20)
    .optional(),
  privacyContactEmail: z.string().trim().email().max(200).optional(),
});

export const complianceUpdateSchema = z.object({
  itemId: z.string().trim().min(1).max(120),
  completed: z.boolean(),
});

export const syncRequestSchema = z.object({
  source: z.enum(["manual", "cron", "demo"]).optional(),
});
