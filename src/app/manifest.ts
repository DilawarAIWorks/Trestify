import { SITE_DESCRIPTION } from "@/lib/site";
import type { MetadataRoute } from "next";
import { getSiteName } from "@/lib/env";

export const dynamic = "force-dynamic";

export default function manifest(): MetadataRoute.Manifest {
  const name = getSiteName();
  return {
    name: `${name} — Fewer, better things`,
    short_name: name,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#FAF9F6",
    theme_color: "#FAF9F6",
    icons: [
      ...[192, 512].map(size => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" })),
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
