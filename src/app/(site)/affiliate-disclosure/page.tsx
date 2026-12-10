import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { AffiliateDisclosure } from "@/components/ui/disclosure";
import { ShieldIcon } from "@/components/ui/icons";
import { buildMetadata } from "@/lib/seo/metadata";
import { SITE_DISCLOSURE } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Affiliate Disclosure",
  description:
    "Trestify's Amazon Associates disclosure: how affiliate links work, what we earn, and the commercial data we deliberately do not display.",
  path: "/affiliate-disclosure",
  keywords: ["affiliate disclosure", "amazon associates", "trestify disclosure"],
});

export default function AffiliateDisclosurePage() {
  return (
    <div className="bg-bg text-ink">
      <section className="border-b border-line">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs
            items={[{ name: "Affiliate Disclosure", path: "/affiliate-disclosure" }]}
            includeJsonLd={false}
          />
          <div className="mt-8 max-w-2xl">
            <p className="kicker">Affiliate disclosure</p>
            <h1 className="display-lg mt-4">How the links work.</h1>
            <p className="lede mt-4">{SITE_DISCLOSURE}</p>
            <p className="mono-note mt-3">Last updated: 10 December 2026</p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container-page grid gap-10 md:grid-cols-[1.3fr_0.7fr]">
          <div className="legal-prose">
            <h2>The short version</h2>
            <p>
              Trestify is a participant in the Amazon Services LLC Associates
              Program, an affiliate advertising program designed to provide a
              means for sites to earn advertising fees by advertising and linking
              to Amazon.com and affiliated sites. As an Amazon Associate, we earn
              from qualifying purchases.
            </p>
            <p>
              If you click an outbound product button and buy something on Amazon,
              the site may receive a commission. The price you pay is the same.
              The commission does not change which products are included, how they
              are ordered, or what the editorial note says.
            </p>

            <h2>How links are labelled</h2>
            <p>
              Every affiliate link is rendered with{" "}
              <code>rel=&quot;sponsored nofollow noopener&quot;</code> and routes
              through the tracked redirect at <code>/out/[slug]</code>. The
              redirect looks up an allowlisted product, records an anonymous
              outbound click, and sends the browser to the product&apos;s Amazon
              URL. It does not append hidden tracking parameters beyond the
              Associates tag configured by the site owner.
            </p>
            <p>
              Contextual disclosures appear near outbound buttons, inside buying
              guides, and in the site footer. The disclosure is not buried in a
              terms page.
            </p>

            <h2>What we do not display</h2>
            <ul>
              <li>
                <strong>Prices.</strong> Amazon is the authoritative source for
                current price, currency, shipping, and seller.
              </li>
              <li>
                <strong>Availability.</strong> Stock states change minute to
                minute and are not mirrored here.
              </li>
              <li>
                <strong>Ratings and reviews.</strong> Star ratings, review counts,
                and review text belong to Amazon and are not reproduced.
              </li>
              <li>
                <strong>Fabricated testing.</strong> We do not claim lab results,
                certifications, or hands-on time that did not happen.
              </li>
              <li>
                <strong>Urgency devices.</strong> No countdown timers, fake
                discounts, or &quot;only three left&quot; messages.
              </li>
            </ul>

            <h2>Editorial independence</h2>
            <p>
              Brands cannot pay for placement. A product&apos;s position in a
              guide is based on the criteria published with that guide. Where a
              product was not tested hands-on, the note says so. Affiliate
              commission rates do not influence inclusion or order.
            </p>

            <h2>Trademarks</h2>
            <p>
              Amazon and the Amazon logo are trademarks of Amazon.com, Inc. or its
              affiliates. Product names, brand names, and imagery belong to their
              respective owners. Trestify is not endorsed by Amazon.
            </p>

            <h2>Questions</h2>
            <p>
              If a link appears broken, mislabelled, or points somewhere
              unexpected, please <Link href="/contact">contact the editorial desk</Link>.
              We would rather remove a link than have a reader land somewhere
              misleading.
            </p>
          </div>

          <aside className="space-y-4">
            <div className="surface-elevated p-5">
              <ShieldIcon className="h-5 w-5 text-accent" />
              <h2 className="mt-3 font-display text-lg font-semibold">The operating rule</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                If a commercial relationship would change the advice, the
                relationship does not belong on this site.
              </p>
            </div>
            <AffiliateDisclosure />
            <div className="surface p-5">
              <p className="field-label">Related pages</p>
              <div className="flex flex-col gap-2 text-sm">
                <Link href="/about" className="link-accent">
                  Editorial standards
                </Link>
                <Link href="/privacy-policy" className="link-accent">
                  Privacy policy
                </Link>
                <Link href="/contact" className="link-accent">
                  Report a problem
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
