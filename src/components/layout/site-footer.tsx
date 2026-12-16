import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { FOOTER_GROUPS, SITE_DISCLOSURE, PINTEREST } from "@/lib/site";
import { getContactEmail, getSiteName } from "@/lib/env";

export function SiteFooter({ categories }: { categories: { slug: string; name: string }[] }) {
  const year = new Date().getFullYear();
  const siteName = getSiteName();
  const email = getContactEmail();

  return (
    <footer className="footer-shell">
      <div className="container-page pt-14 md:pt-20">
        <div className="grid gap-10 border-b border-line pb-12 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-8">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Explore everyday finds by category, compare the details and check the exact variant before you buy.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-sm">
              {email && <a href={`mailto:${email}`} className="link-accent break-all">{email}</a>}
              <a className="link-accent" href={PINTEREST}>Pinterest</a>
              {process.env.NEWSLETTER_URL?.startsWith("https://") &&
                <a className="link-accent" href={process.env.NEWSLETTER_URL}>Newsletter</a>}
            </div>
          </div>

          {FOOTER_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="footer-col-title">{group.title}</p>
              <ul>
                {(group.title === "Discover" ? [...group.links, ...categories.map(({slug, name}) => ({href: "/category/" + slug, label: name}))] : group.links).map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="footer-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-b border-line py-8">
          <div className="disclosure-bar">
            <strong>Amazon Associates disclosure.</strong> {SITE_DISCLOSURE} As
            an affiliate, {siteName} earns from qualifying purchases made through
            outbound links on this site. This never changes the price you pay.
            Check Amazon for current prices and availability. We
            never accept payment for a ranking. Read the full{" "}
            <Link href="/affiliate-disclosure" className="link-accent">
              affiliate disclosure
            </Link>
            .
          </div>
        </div>

        <div className="flex flex-col gap-4 py-6 text-xs text-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {siteName}. All editorial content is original. Product
            names and brands are property of their respective owners.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/privacy-policy" className="footer-link">
              Privacy
            </Link>
            <Link href="/affiliate-disclosure" className="footer-link">
              Affiliate disclosure
            </Link>
            <Link href="/contact" className="footer-link">
              Contact
            </Link>
            <Link href="/sitemap.xml" className="footer-link">
              Sitemap
            </Link>
          </div>
        </div>
      </div>

      <div className="overflow-hidden px-2 pb-2" aria-hidden="true">
        <p className="footer-wordmark">{siteName.toLowerCase()}</p>
      </div>
    </footer>
  );
}
