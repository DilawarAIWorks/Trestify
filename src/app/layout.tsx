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
  description:
    "An independent, editorial product discovery catalogue for kitchen, electronics, home, and fitness. Researched by humans, linked honestly, never ranked by a hidden sponsor.",
  applicationName: siteName,
  authors: [{ name: `${siteName} Editorial` }],
  creator: `${siteName} Editorial`,
  publisher: siteName,
  formatDetection: { telephone: false, email: false, address: false },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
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

const FONTSHARE_CSS =
  "https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@400,500,600,700&f[]=satoshi@400,500,700&f[]=boska@400,500,600,700&f[]=general-sans@400,500,600&f[]=clash-display@400,500,600,700&f[]=switzer@400,500,600&f[]=zodiak@400,700&f[]=tanker@400&f[]=supreme@400,500,700&display=swap";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTSHARE_CSS} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
