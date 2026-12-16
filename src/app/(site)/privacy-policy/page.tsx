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
              With analytics consent, Trestify records a pseudonymous view
              event containing the product slug, category, timestamp, device type
              (mobile, tablet, desktop, or unknown), country code from Cloudflare&apos;s
              edge, and a daily-rotating session hash. The hash is computed from
              the IP address and user agent in memory, with a server-side secret
              and the current date. The raw IP address and user agent are not
              written to the database.
            </p>
            <p>
              With consent, following an Amazon link generates a click event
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
              script unloaded and stops first-party view and click measurement.
              A preference cookie stores your choice for six months.
            </p>

            <h2 id="cookies">Cookies and local storage</h2>
            <p>
              After consent we use session storage to avoid counting the same product
              view twice and may use Google Analytics cookies. Amazon sets its own
              cookies on its website.
            </p>

            <h2 id="retention">Retention</h2>
            <p>
              Click and view events are kept for up to 400 days for editorial
              reporting, then deleted or aggregated. Nothing in the analytics tables contains a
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
                <strong>Hosting.</strong> Vercel or Cloudflare serves site content and may provide approximate location data.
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
              {email && <>Privacy questions can go to <a href={`mailto:${email}`}>{email}</a>. </>}For
              affiliate-link questions, see the{" "}
              <Link href="/affiliate-disclosure">affiliate disclosure</Link>. For
              editorial corrections, see the <Link href="/contact">contact page</Link>.
            </p>

          </div>
        </div>
      </section>
    </div>
  );
}
