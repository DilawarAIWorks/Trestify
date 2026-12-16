import { Fonts } from "@/components/layout/fonts";
import { SITE_DESCRIPTION } from "@/lib/site";
import type { Metadata, Viewport } from "next";
import { getSiteName, getSiteUrl } from "@/lib/env";
import "./globals.css";

const siteName = getSiteName();
const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} — Fewer, better things`,
    template: `%s · ${siteName}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: siteName,
  authors: [{ name: `${siteName} Editorial` }],
  creator: `${siteName} Editorial`,
  publisher: siteName,
  formatDetection: { telephone: false, email: false, address: false },
  icons: {
    icon: [{ url: "/favicon.ico" }, { url: "/icon-192.png", sizes: "192x192", type: "image/png" }, { url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    siteName,
    locale: "en_US",
    url: siteUrl,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f6" },
    { media: "(prefers-color-scheme: dark)", color: "#090b10" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-US">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
      </head>
      <body>{children}<Fonts /></body>
    </html>
  );
}
