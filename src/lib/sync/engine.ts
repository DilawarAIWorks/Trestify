import "server-only";
import type { SyncDiagnostic, SyncRun } from "@/types/analytics";
import type { Product } from "@/types/product";
import type { StoreAdapter } from "@/lib/db/types";
import { getStore } from "@/lib/db";
import { sha256Hex } from "@/lib/crypto";
import { getAmazonTag } from "@/lib/env";
import { getAmazonTag as getUrlTag } from "@/lib/amazon";
import { slugify, uniqueSlug } from "@/lib/slug";
import { resolveSyncSource, type SourceImage, type SyncSource } from "@/lib/sync/sources";
import type { SheetProductInput } from "@/lib/validation/schemas";

export interface RunSyncOptions {
  source?: "auto" | "demo" | "google";
  store?: StoreAdapter;
}

interface ImageLookup {
  exact: Map<string, SourceImage>;
  basename: Map<string, SourceImage>;
}

function createLookup(images: SourceImage[]): ImageLookup {
  const exact = new Map<string, SourceImage>();
  const basename = new Map<string, SourceImage>();
  for (const image of images) {
    exact.set(image.name.toLowerCase(), image);
    const base = image.name.toLowerCase().replace(/\.[a-z0-9]+$/i, "");
    if (!basename.has(base)) basename.set(base, image);
  }
  return { exact, basename };
}

function lookupImage(filename: string, lookup: ImageLookup): SourceImage | null {
  const clean = filename.trim().toLowerCase();
  if (!clean) return null;
  if (lookup.exact.has(clean)) return lookup.exact.get(clean) ?? null;
  const base = clean.replace(/\.[a-z0-9]+$/i, "");
  return lookup.basename.get(base) ?? lookup.basename.get(clean) ?? null;
}

function imageUrl(image: SourceImage, slug: string): string {
  if (image.publicPath) return image.publicPath;
  if (/^listing-/i.test(image.name)) slug = "listing-" + slug;
  const extension = image.mimeType.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
  return `/api/images/${slug}.${encodeURIComponent(image.fileId)}.${extension}?v=${encodeURIComponent(image.modifiedTime)}`;
}

function hashPayload(input: SheetProductInput): string {
  return JSON.stringify({
    name: input.name,
    imageFilename: input.imageFilename,
    category: input.category,
    affiliateUrl: input.affiliateUrl,
    description: input.description,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
    keywords: input.keywords,
    brand: input.brand ?? null,
    subcategory: input.subcategory ?? null,
    featured: input.featured,
    additionalImages: input.additionalImages,
    themeOverride: input.themeOverride ?? null,
    keyFeatures: input.keyFeatures,
    pros: input.pros,
    cons: input.cons,
    lastUpdated: input.lastUpdated ?? null,
  });
}

/**
 * Idempotent sync orchestrator. Validates every row, resolves images, diffs
 * against the previous cache, replaces the published catalog atomically, and
 * always records a sync run (including failures). The previous catalog is kept
 * if the sync fails before replacement.
 */
export async function runSync(options: RunSyncOptions = {}): Promise<SyncRun> {
  const store = options.store ?? (await getStore());
  const source = resolveSyncSource(options.source ?? "auto");
  const run: SyncRun = {
    id: crypto.randomUUID(),
    startedAt: new Date().toISOString(),
    finishedAt: null,
    status: "running",
    source: source.mode,
    fetched: 0,
    created: 0,
    updated: 0,
    unpublished: 0,
    skipped: 0,
    errors: [],
    diagnostics: [],
  };
  await store.createSyncRun(run);

  const diagnostics: SyncDiagnostic[] = [];

  try {
    const sourceResult = await source.fetchRows();
    run.fetched = sourceResult.fetchedCount;

    for (const error of sourceResult.errors) {
      run.skipped += 1;
      diagnostics.push({
        type: "invalid_row",
        rowNumber: error.rowNumber,
        message: `Row ${error.rowNumber}: ${error.message}`,
      });
    }

    let sourceImages: SourceImage[] = [];
    try {
      sourceImages = await source.fetchImages();
    } catch (error) {
      diagnostics.push({
        type: "missing_image",
        message: `Image source could not be read; placeholders will be used. ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      });
    }

    if (sourceImages.length === 0 && source.mode === "google") {
      diagnostics.push({
        type: "missing_image",
        message:
          "No images were found. Check GOOGLE_DRIVE_IMAGES_FOLDER_ID and share the folder with the service account.",
      });
    }

    if (sourceResult.rows.length === 0) {
      throw new Error(
        "The sheet returned no data rows. The previous catalog has been kept.",
      );
    }

    const lookup = createLookup(sourceImages);
    const takenSlugs = new Set<string>();
    const existing = await store.listProducts();
    const existingBySlug = new Map(existing.map((product) => [product.slug, product]));
    const products: Product[] = [];
    const driveMap: Record<string, { name: string; mimeType: string; modifiedTime: string }> = {};
    const expectedTag = getAmazonTag();
    const syncedAt = new Date().toISOString();

    for (const row of sourceResult.rows) {
      const input = row.input;

      if (!input.published) {
        run.skipped += 1;
        continue;
      }

      if (source.mode === "google") {
        const tag = getUrlTag(input.affiliateUrl);
        if (!expectedTag || tag !== expectedTag) {
          run.skipped += 1;
          diagnostics.push({
            type: "invalid_affiliate_url",
            rowNumber: row.rowNumber,
            productName: input.name,
            message: `Row ${row.rowNumber}: affiliate tag "${tag ?? "missing"}" does not match AMAZON_ASSOCIATE_TAG "${expectedTag || "unset"}".`,
          });
          continue;
        }
      }

      const desiredSlug = slugify(input.slug || input.name);
      const slug = uniqueSlug(desiredSlug, takenSlugs);
      if (slug !== desiredSlug) {
        diagnostics.push({
          type: "duplicate_slug",
          rowNumber: row.rowNumber,
          productName: input.name,
          message: `Row ${row.rowNumber}: slug collision; assigned "${slug}".`,
        });
      }

      const matched = lookupImage(input.imageFilename, lookup);
      let image = "/demo/placeholder.svg";
      let imageStatus: Product["imageStatus"] = "missing";
      let imageFileId: string | null = null;

      if (matched) {
        image = imageUrl(matched, slug);
        imageStatus = matched.publicPath ? "demo" : "ok";
        imageFileId = matched.publicPath ? null : matched.fileId;
        if (!matched.publicPath) {
          driveMap[matched.fileId] = {
            name: matched.name,
            mimeType: matched.mimeType,
            modifiedTime: matched.modifiedTime,
          };
        }
      } else {
        diagnostics.push({
          type: "missing_image",
          rowNumber: row.rowNumber,
          productName: input.name,
          message: `Row ${row.rowNumber}: image "${input.imageFilename}" was not found in Drive. A themed placeholder will be used.`,
        });
      }

      const additionalImages: string[] = [];
      for (const filename of input.additionalImages) {
        const extra = lookupImage(filename, lookup);
        if (extra) {
          additionalImages.push(imageUrl(extra, `${slug}-${additionalImages.length + 2}`));
          if (!extra.publicPath) {
            driveMap[extra.fileId] = {
              name: extra.name,
              mimeType: extra.mimeType,
              modifiedTime: extra.modifiedTime,
            };
          }
        } else {
          diagnostics.push({
            type: "missing_image",
            rowNumber: row.rowNumber,
            productName: input.name,
            message: `Row ${row.rowNumber}: additional image "${filename}" was not found; it was skipped.`,
          });
        }
      }

      const contentHash = await sha256Hex(hashPayload(input));
      products.push({
        id: `product-${slug}`,
        slug,
        name: input.name,
        brand: input.brand ?? null,
        category: input.category,
        subcategory: input.subcategory ?? null,
        description: input.description,
        seoTitle: input.seoTitle,
        seoDescription: input.seoDescription,
        keywords: input.keywords,
        affiliateUrl: input.affiliateUrl,
        image,
        imageFileId,
        additionalImages,
        keyFeatures: input.keyFeatures,
        pros: input.pros,
        cons: input.cons,
        featured: input.featured,
        published: true,
        themeOverride: input.themeOverride ?? null,
        imageStatus,
        contentHash,
        lastUpdated: [input.lastUpdated, matched?.modifiedTime,
          ...input.additionalImages.map(name => lookupImage(name, lookup)?.modifiedTime)]
          .filter((value): value is string => !!value && Number.isFinite(Date.parse(value)))
          .map(value => new Date(value).toISOString()).sort().at(-1) ?? "",
        syncedAt,
        source: source.mode,
      });
    }

    if (products.length === 0) {
      throw new Error(
        "No publishable products remained after validation. The previous catalog has been kept.",
      );
    }

    for (const product of products) {
      const previous = existingBySlug.get(product.slug);
      if (!previous) run.created += 1;
      else if (previous.contentHash !== product.contentHash) run.updated += 1;
    }
    const newSlugs = new Set(products.map((product) => product.slug));
    run.unpublished = existing.filter((product) => !newSlugs.has(product.slug)).length;

    await store.replacePublishedProducts(products);

    if (source.mode === "google") {
      await store.setSettings({ drive_image_map: JSON.stringify(driveMap) });
    }

    run.status = diagnostics.some((diagnostic) =>
      [
        "missing_image",
        "invalid_affiliate_url",
        "invalid_row",
        "duplicate_slug",
      ].includes(diagnostic.type),
    )
      ? "partial"
      : "success";
  } catch (error) {
    run.status = "failed";
    run.errors.push(error instanceof Error ? error.message : "Unknown sync failure");
  }

  run.diagnostics = diagnostics;
  run.finishedAt = new Date().toISOString();

  try {
    await store.finishSyncRun(run);
  } catch (error) {
    console.error("[trestify] could not persist sync run", error);
  }

  return run;
}

export { resolveSyncSource, type SyncSource };
