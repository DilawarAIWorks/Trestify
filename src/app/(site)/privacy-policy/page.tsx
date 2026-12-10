import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { ConsentControls } from "@/components/analytics/google-analytics";
import { getContactEmail } from "@/lib/env";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How Trestify handles analytics, outbound click data, consent, and privacy requests. No raw IP storage, no cross-site identifiers, no data sales.",
  path: "/privacy-policy",
  keywords: ["trestify privacy", "analytics consent", "affiliate privacy"],
});

export default function PrivacyPage() {
  const email = getContactEmail();
  return (
    <div className="bg-bg text-ink">
      <section className="border-b border-line">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs items={[{ name: "Privacy Policy", path: "/privacy-policy" }]} includeJsonLd={false} />
          <div className="mt-8 max-w-2xl">
            <p className="kicker">Privacy</p>
            <h1 className="display-lg mt-4">A short, specific privacy policy.</h1>
            <p className="lede mt-4">
              Trestify is an editorial catalogue, not an advertising network. We
              collect the minimum needed to understand which pages and products
              are useful, and we never store raw IP addresses.
            </p>
            <p className="mono-note mt-3">Last updated: 10 December 2026</p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container-page grid gap-10 md:grid-cols-[0.7fr_1.3fr]">
          <aside className="space-y-3">
            <p className="kicker-plain">On this page</p>
            <nav className="flex flex-col gap-1 text-sm text-muted">
              {[
                ["What we collect", "#collect"],
                ["Outbound clicks", "#clicks"],
                ["Analytics and consent", "#analytics"],
                ["Cookies", "#cookies"],
                ["Retention", "#retention"],
                ["Third parties", "#third-parties"],
                ["Your choices", "#choices"],
                ["Contact", "#contact"],
              ].map(([label, href]) => (
                <a key={href} href={href} className="footer-link">
                  {label}
                </a>
              ))}
            </nav>
            <div className="divider" />
            <ConsentControls />
          </aside>

          <div className="legal-prose">
            <h2 id="collect">What we collect</h2>
            <p>
              When you visit a product page, Trestify records a pseudonymous view
              event containing the product slug, category, timestamp, device type
              (mobile, tablet, desktop, or unknown), country code from Cloudflare&apos;s
              edge, and a daily-rotating session hash. The hash is computed from
              the IP address and user agent in memory, with a server-side secret
              and the current date. The raw IP address and user agent are not
              written to the database.
            </p>
            <p>
              When you follow an outbound affiliate link, we record a click event
              with the same fields plus an approximate city and the referring
              domain, when the browser provides one. This tells the owner which
              products are being explored. It does not tell us whether you bought
              anything.
            </p>

            <h2 id="clicks">What outbound clicks are — and are not</h2>
            <p>
              Outbound clicks are an interest signal, not a sale. Amazon reports
              actual purchases and commissions separately in its Associates
              dashboard. Trestify never labels a click as a sale, a conversion, or
              revenue. No Amazon order data is ingested into this site.
            </p>

            <h2 id="analytics">Analytics and consent</h2>
            <p>
              If a Google Analytics 4 measurement ID is configured, the GA4 script
              loads only after you explicitly allow analytics. Declining keeps the
              script unloaded. Your choice is stored in your browser&apos;s local
              storage under <code>trestify.analytics-consent</code>. GA4 is
              configured with IP anonymisation. The private first-party click
              counter runs without GA4 and uses the pseudonymous fields described
              above.
            </p>

            <h2 id="cookies">Cookies and local storage</h2>
            <p>
              Trestify does not set advertising cookies. The public site uses
              local storage for your analytics choice and session storage to avoid
              double-counting a product view in the same browser session. The
              private admin console uses a single HTTP-only, SameSite=Lax session
              cookie after owner login; that cookie is not present on public pages.
            </p>

            <h2 id="retention">Retention</h2>
            <p>
              Click and view events are kept for up to 400 days for editorial
              reporting, then deleted or aggregated. Sync run logs are kept for
              operational diagnostics. Nothing in the analytics tables contains a
              name, email address, precise location, or raw network identifier.
            </p>

            <h2 id="third-parties">Third parties</h2>
            <ul>
              <li>
                <strong>Amazon.</strong> Outbound links lead to Amazon. Once you
                leave Trestify, Amazon&apos;s privacy policy and cookies apply.
              </li>
              <li>
                <strong>Google Analytics 4.</strong> Optional, consent-gated
                visitor analytics, only when configured by the site owner.
              </li>
              <li>
                <strong>Cloudflare.</strong> Hosting, edge geography, and security.
                Cloudflare supplies country and city headers at the edge; Trestify
                reads them without calling a third-party lookup service.
              </li>
              <li>
                <strong>Fontshare and Google Fonts.</strong> Web fonts are loaded
                from their CDNs. These requests necessarily include your IP address
                in the same way as any font request.
              </li>
            </ul>

            <h2 id="choices">Your choices</h2>
            <p>
              You can change your analytics choice at any time using the control
              in the sidebar. You can also clear site data in your browser. Because
              the site does not maintain user accounts or store raw IP addresses,
              there is no profile to delete; you can still contact us with a privacy
              question and we will investigate.
            </p>

            <h2 id="contact">Contact</h2>
            <p>
              Privacy questions: <a href={`mailto:${email}`}>{email}</a>. For
              affiliate-link questions, see the{" "}
              <Link href="/affiliate-disclosure">affiliate disclosure</Link>. For
              editorial corrections, see the <Link href="/contact">contact page</Link>.
            </p>
            <p className="text-xs text-muted">
              This policy describes the current implementation. It is not legal
              advice; the site owner should review it against the laws that apply
              to their audience before launch.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
