import "server-only";
import { getGoogleAccessToken } from "@/lib/google/auth";
import { getGoogleDriveImagesFolderId } from "@/lib/env";

export interface DriveImage {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  size: string | null;
}

interface DriveListResponse {
  files?: {
    id?: string;
    name?: string;
    mimeType?: string;
    modifiedTime?: string;
    size?: string;
  }[];
  nextPageToken?: string;
}

const IMAGE_MIME_PREFIX = "image/";

function escapeQueryValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

/**
 * Indexes the Drive images folder once per sync. Matches are by exact filename
 * (case-insensitive) and by basename, so `photo.jpg` in the Sheet matches a
 * Drive file named `photo.jpg` in the configured folder.
 */
export async function fetchDriveImages(): Promise<DriveImage[]> {
  const folderId = getGoogleDriveImagesFolderId();
  if (!folderId) return [];

  const token = await getGoogleAccessToken([
    "https://www.googleapis.com/auth/drive.readonly",
  ]);
  const files: DriveImage[] = [];
  let pageToken: string | undefined;

  for (let page = 0; page < 10; page += 1) {
    const params = new URLSearchParams({
      q: `'${escapeQueryValue(folderId)}' in parents and trashed = false`,
      fields: "nextPageToken, files(id, name, mimeType, modifiedTime, size)",
      pageSize: "1000",
      supportsAllDrives: "true",
      includeItemsFromAllDrives: "true",
    });
    if (pageToken) params.set("pageToken", pageToken);

    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(
        `Google Drive listing failed (${response.status}). Check the folder id and that the folder is shared with the service account.${
          detail ? ` ${detail.slice(0, 240)}` : ""
        }`,
      );
    }

    const payload = (await response.json()) as DriveListResponse;
    for (const file of payload.files ?? []) {
      if (!file.id || !file.name) continue;
      if (file.mimeType && !file.mimeType.startsWith(IMAGE_MIME_PREFIX)) continue;
      files.push({
        id: file.id,
        name: file.name,
        mimeType: file.mimeType || "image/jpeg",
        modifiedTime: file.modifiedTime || new Date().toISOString(),
        size: file.size ?? null,
      });
    }
    pageToken = payload.nextPageToken;
    if (!pageToken) break;
  }

  return files;
}

export interface DriveImageIndex {
  exact: Map<string, DriveImage>;
  basename: Map<string, DriveImage>;
}

export function buildDriveImageIndex(images: DriveImage[]): DriveImageIndex {
  const exact = new Map<string, DriveImage>();
  const basename = new Map<string, DriveImage>();
  for (const image of images) {
    exact.set(image.name.toLowerCase(), image);
    const base = image.name.toLowerCase().replace(/\.[a-z0-9]+$/i, "");
    if (!basename.has(base)) basename.set(base, image);
  }
  return { exact, basename };
}

export function resolveDriveImage(
  filename: string,
  index: DriveImageIndex,
): DriveImage | null {
  const clean = filename.trim().toLowerCase();
  if (!clean) return null;
  if (index.exact.has(clean)) return index.exact.get(clean) ?? null;
  const base = clean.replace(/\.[a-z0-9]+$/i, "");
  return index.basename.get(base) ?? index.basename.get(clean) ?? null;
}

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

export async function fetchDriveImageBytes(
  fileId: string,
): Promise<{ bytes: ArrayBuffer; contentType: string }> {
  const token = await getGoogleAccessToken([
    "https://www.googleapis.com/auth/drive.readonly",
  ]);
  const response = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
  );
  if (!response.ok) {
    throw new Error(`Google Drive image fetch failed (${response.status})`);
  }
  const contentLength = Number(response.headers.get("content-length") || 0);
  if (contentLength > MAX_IMAGE_BYTES) {
    throw new Error("Google Drive image exceeds the 15 MB proxy limit");
  }
  const bytes = await response.arrayBuffer();
  if (bytes.byteLength > MAX_IMAGE_BYTES) {
    throw new Error("Google Drive image exceeds the 15 MB proxy limit");
  }
  return {
    bytes,
    contentType: response.headers.get("content-type") || "image/jpeg",
  };
}
