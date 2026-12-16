import MissingPage from "./(site)/not-found";
import type { Metadata } from "next";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function NotFound() {
  return (
    <SiteLayout><MissingPage /></SiteLayout>
  );
}
