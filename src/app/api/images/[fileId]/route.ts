import { NextResponse } from "next/server";
import { getImagesBucket } from "@/lib/cloudflare";
import { fetchDriveImageBytes } from "@/lib/google/drive";
import { getStore } from "@/lib/db";
import { isGoogleConfigured } from "@/lib/env";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FILE_ID_PATTERN = /^[A-Za-z0-9_-]{10,160}$/;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const IMAGE_HEADERS = {
  "Cache-Control": "public, max-age=31536000, immutable",
  "X-Content-Type-Options": "nosniff",
  "Content-Disposition": "inline",
};

async function isKnownImage(fileId: string): Promise<boolean> {
  try {
    const store = await getStore();
    const settings = await store.getSettings();
    const raw = settings.drive_image_map;
    // Fail closed: without the sync-produced allowlist we cannot prove the id
    // belongs to an image referenced by the catalogue.
    if (!raw) return false;
    const map = JSON.parse(raw) as Record<string, unknown>;
    return Object.prototype.hasOwnProperty.call(map, fileId);
  } catch (error) {
    console.error("[trestify] image allowlist read failed", error);
    return false;
  }
}

function cacheKey(fileId: string, version: string | null): string {
  // The `v` query carries the Drive modified time, so a replaced file gets a
  // new immutable cache entry instead of serving stale bytes for a year.
  const cleanVersion = (version ?? "v1").replace(/[^A-Za-z0-9._-]/g, "").slice(0, 48) || "v1";
  return `images/${fileId}/${cleanVersion}`;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ fileId: string }> },
) {
  const { fileId: filename } = await context.params;
  // Old plain Drive IDs remain valid for links already in circulation.
  const fileId = filename.match(/^[a-z0-9-]+\.([\w-]+)\.(?:png|jpg|webp|gif|avif)$/i)?.[1] ?? filename;
  const version = new URL(request.url).searchParams.get("v");
  const key = cacheKey(fileId, version);

  if (!FILE_ID_PATTERN.test(fileId)) {
    return new NextResponse("Invalid image id", { status: 400 });
  }
  if (!(await isKnownImage(fileId))) {
    return new NextResponse("Image not found", { status: 404 });
  }

  const bucket = await getImagesBucket();
  if (bucket) {
    try {
      const cached = await bucket.get(key);
      if (cached) {
        const contentType = cached.httpMetadata?.contentType || "image/jpeg";
        if (!ALLOWED_TYPES.has(contentType)) {
          return new NextResponse("Unsupported image type", { status: 415 });
        }
        return new NextResponse(cached.body, {
          headers: { ...IMAGE_HEADERS, "Content-Type": contentType },
        });
      }
    } catch (error) {
      console.error("[trestify] R2 image read failed", error);
    }
  }

  if (!isGoogleConfigured()) {
    return new NextResponse("Image source is not configured", { status: 404 });
  }

  try {
    const { bytes, contentType } = await fetchDriveImageBytes(fileId);
    const normalized = contentType.split(";")[0].trim().toLowerCase();
    if (!ALLOWED_TYPES.has(normalized)) {
      return new NextResponse("Unsupported image type", { status: 415 });
    }

    if (bucket) {
      try {
        await bucket.put(key, bytes, {
          httpMetadata: {
            contentType: normalized,
            cacheControl: "public, max-age=31536000, immutable",
          },
        });
      } catch (error) {
        console.error("[trestify] R2 image cache write failed", error);
      }
    }

    return new NextResponse(bytes, {
      headers: { ...IMAGE_HEADERS, "Content-Type": normalized },
    });
  } catch (error) {
    console.error("[trestify] image proxy failed", error);
    return new NextResponse("Image unavailable", { status: 404 });
  }
}
