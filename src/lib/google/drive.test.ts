import { describe, expect, it } from "vitest";
import {
  buildDriveImageIndex,
  resolveDriveImage,
  type DriveImage,
} from "@/lib/google/drive";

const images: DriveImage[] = [
  {
    id: "file-photo",
    name: "Photo.JPG",
    mimeType: "image/jpeg",
    modifiedTime: "2026-12-01T00:00:00.000Z",
    size: "2048",
  },
  {
    id: "file-hero",
    name: "hero-shot.png",
    mimeType: "image/png",
    modifiedTime: "2026-12-01T00:00:00.000Z",
    size: null,
  },
];

describe("buildDriveImageIndex / resolveDriveImage", () => {
  const index = buildDriveImageIndex(images);

  it("matches filenames case-insensitively", () => {
    expect(resolveDriveImage("photo.jpg", index)?.id).toBe("file-photo");
    expect(resolveDriveImage("PHOTO.JPG", index)?.id).toBe("file-photo");
  });

  it("falls back to a basename match when the extension differs", () => {
    expect(resolveDriveImage("hero-shot.webp", index)?.id).toBe("file-hero");
    expect(resolveDriveImage("hero-shot", index)?.id).toBe("file-hero");
  });

  it("returns null for blank or unknown filenames", () => {
    expect(resolveDriveImage("", index)).toBeNull();
    expect(resolveDriveImage("   ", index)).toBeNull();
    expect(resolveDriveImage("missing.jpg", index)).toBeNull();
  });
});
