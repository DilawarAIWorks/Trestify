import type { MetadataRoute } from "next";
import { getSiteName } from "@/lib/env";

export const dynamic = "force-dynamic";

export default function manifest(): MetadataRoute.Manifest {
  const name = getSiteName();
  return {
    name: `${name} — Fewer, better things`,
    short_name: name,
    description:
      "An independent editorial catalogue of considered products for the kitchen, electronics, home, and fitness.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF9F6",
    theme_color: "#FAF9F6",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
