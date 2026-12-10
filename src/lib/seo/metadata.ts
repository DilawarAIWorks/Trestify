import type { Metadata } from "next";
import { getSiteName, getSiteUrl } from "@/lib/env";

interface MetadataInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  noindex?: boolean;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
}

export function buildMetadata({
  title,
  description,
  path,
  keywords,
  noindex = false,
  type = "website",
  publishedTime,
  modifiedTime,
  section,
}: MetadataInput): Metadata {
  const siteName = getSiteName();
  const base = getSiteUrl();
  const canonical = new URL(path.startsWith("/") ? path : `/${path}`, base).toString();
  const ogImage = new URL("/opengraph-image", base).toString();

  return {
    metadataBase: new URL(base),
    title,
    description,
    keywords,
    alternates: { canonical },
    robots: noindex
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : { index: true, follow: true },
    openGraph: {
      type,
      siteName,
      title,
      description,
      url: canonical,
      images: [{ url: ogImage, width: 1200, height: 630, alt: `${siteName} — ${title}` }],
      ...(type === "article"
        ? {
            publishedTime,
            modifiedTime,
            section,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
