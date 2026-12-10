import "server-only";
import type { SheetProductInput } from "@/lib/validation/schemas";
import { sheetProductInputSchema } from "@/lib/validation/schemas";
import { fetchSheetProducts } from "@/lib/google/sheets";
import { fetchDriveImages } from "@/lib/google/drive";
import { DEMO_PRODUCTS } from "@/lib/data/demo-products";
import { isDemoMode, isGoogleConfigured, getGoogleSheetId } from "@/lib/env";

export interface SourceRow {
  input: SheetProductInput;
  rowNumber: number;
}

export interface SourceError {
  rowNumber: number;
  message: string;
}

export interface SourceImage {
  name: string;
  fileId: string;
  mimeType: string;
  modifiedTime: string;
  /** Set for demo fixtures: a public path served directly from /public. */
  publicPath?: string;
}

export interface SourceReadResult {
  rows: SourceRow[];
  errors: SourceError[];
  fetchedCount: number;
}

export interface SyncSource {
  mode: "google" | "demo";
  label: string;
  fetchRows(): Promise<SourceReadResult>;
  fetchImages(): Promise<SourceImage[]>;
}

export function isGoogleSyncReady(): boolean {
  return Boolean(isGoogleConfigured() && getGoogleSheetId());
}

function createGoogleSource(): SyncSource {
  return {
    mode: "google",
    label: "Google Sheets + Drive",
    fetchRows: async () => {
      const result = await fetchSheetProducts();
      return {
        rows: result.rows,
        errors: result.errors,
        fetchedCount: result.fetchedCount,
      };
    },
    fetchImages: async () => {
      const images = await fetchDriveImages();
      return images.map((image) => ({
        name: image.name,
        fileId: image.id,
        mimeType: image.mimeType,
        modifiedTime: image.modifiedTime,
      }));
    },
  };
}

function demoImageFilename(path: string): string {
  return path.split("/").pop() || "image.svg";
}

function createDemoSource(): SyncSource {
  const rows: SourceRow[] = [];
  const errors: SourceError[] = [];

  DEMO_PRODUCTS.forEach((product, index) => {
    const imageFilename = demoImageFilename(product.image);
    const raw = {
      name: product.name,
      imageFilename,
      category: product.category,
      affiliateUrl: product.affiliateUrl,
      description: product.description,
      seoTitle: product.seoTitle,
      seoDescription: product.seoDescription,
      keywords: product.keywords,
      published: true,
      lastUpdated: product.lastUpdated,
      brand: product.brand ?? undefined,
      subcategory: product.subcategory ?? undefined,
      featured: product.featured,
      additionalImages: product.additionalImages.map(demoImageFilename),
      themeOverride: product.themeOverride ?? undefined,
      keyFeatures: product.keyFeatures,
      pros: product.pros,
      cons: product.cons,
      slug: product.slug,
    };
    const parsed = sheetProductInputSchema.safeParse(raw);
    if (!parsed.success) {
      errors.push({
        rowNumber: index + 2,
        message: parsed.error.issues.map((issue) => issue.message).join("; "),
      });
      return;
    }
    rows.push({ input: parsed.data, rowNumber: index + 2 });
  });

  const images: SourceImage[] = DEMO_PRODUCTS.map((product) => ({
    name: demoImageFilename(product.image),
    fileId: `demo-${product.slug}`,
    mimeType: product.image.endsWith(".svg") ? "image/svg+xml" : "image/jpeg",
    modifiedTime: product.lastUpdated,
    publicPath: product.image,
  }));

  return {
    mode: "demo",
    label: "Demo fixtures",
    fetchRows: async () => ({
      rows,
      errors,
      fetchedCount: DEMO_PRODUCTS.length,
    }),
    fetchImages: async () => images,
  };
}

export function resolveSyncSource(
  requested: "auto" | "demo" | "google" = "auto",
): SyncSource {
  if (requested === "demo") {
    if (!isDemoMode()) {
      throw new Error(
        "The demo sync source is disabled in production. Set DEMO_MODE=true only for local evaluation.",
      );
    }
    return createDemoSource();
  }
  if (requested === "google") return createGoogleSource();
  if (isDemoMode() && !isGoogleSyncReady()) return createDemoSource();
  return createGoogleSource();
}
