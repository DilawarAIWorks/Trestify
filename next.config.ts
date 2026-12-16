import { getSiteUrl, productionOrigin } from "./src/lib/origin";
import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: { inlineCss: true },
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 750, 828, 960, 1080, 1280, 1600],
    imageSizes: [48, 64, 96, 128, 192, 256, 320],
    contentDispositionType: "inline",
  },
  async redirects() {
    const target = getSiteUrl();
    if (target === productionOrigin) return [];
    return [{
      source: "/:path*",
      has: [{ type: "host" as const, value: new URL(productionOrigin).host.replaceAll(".", "\\.") }],
      destination: new URL(target).origin + "/:path*",
      statusCode: 301 as const,
    }];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/api/((?!images/).*)",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/out/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
