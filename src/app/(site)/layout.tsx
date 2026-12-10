import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { getPrimaryCategoryDefinitions, getTheme } from "@/lib/themes/registry";
import { getPublicConfig } from "@/lib/settings";
import type { NavCategory } from "@/lib/site";
import type { PrimaryCategorySlug } from "@/types/theme";

// The site shell reads owner-managed analytics settings and every catalogue
// page reads D1. Rendering at request time keeps deployed HTML in sync with the
// database instead of freezing build-time demo fixtures into the static output.
export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const categories: NavCategory[] = getPrimaryCategoryDefinitions().map((definition) => {
    const theme = getTheme(definition.themeId);
    return {
      slug: definition.slug as PrimaryCategorySlug,
      name: definition.name,
      tagline: definition.tagline,
      navDescription: theme.navDescription,
      accent: theme.palette.accent,
      background: theme.palette.bg,
      text: theme.palette.textPrimary,
      sampleImage: definition.image,
    };
  });

  // Owner-managed analytics settings. Deployment identity (site name, URL)
  // remains environment-driven so metadata is stable and cacheable.
  const config = await getPublicConfig();

  return (
    <div data-theme="global" className="theme-scope flex min-h-screen flex-col">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SiteHeader categories={categories} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <GoogleAnalytics
        measurementId={config.ga4MeasurementId}
        enabled={config.analyticsEnabled}
      />
    </div>
  );
}
