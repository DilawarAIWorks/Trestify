import { PINTEREST } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { AffiliateDisclosure } from "@/components/ui/disclosure";
import { getContactEmail } from "@/lib/env";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Contact the Trestify Editorial Desk",
  description:
    "Reach the Trestify editorial desk for corrections, product suggestions, accessibility issues, privacy requests, or partnership questions.",
  path: "/contact",
  keywords: ["contact trestify", "editorial corrections", "privacy request"],
});

export default function ContactPage() {
  const email = getContactEmail();
  return (
    <div className="bg-bg text-ink">
      <section className="border-b border-line">
        <div className="container-page py-10 md:py-14">
          <Breadcrumbs items={[{ name: "Contact", path: "/contact" }]} includeJsonLd={false} />
          <div className="mt-8 max-w-2xl">
            <p className="kicker">Contact</p>
            <h1 className="display-lg mt-4">Talk to the editorial desk.</h1>
            <p className="lede mt-4">
              Corrections, product suggestions, accessibility problems, privacy
              requests, and genuine editorial questions are all welcome. Sponsored
              placement requests are not.
            </p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container-page grid gap-8 md:grid-cols-[1fr_0.9fr]">
          <div className="surface-elevated p-6 md:p-8">
            <p className="field-label">Contact Trestify</p>
            {email && <p><a href={`mailto:${email}`} className="link-accent break-all text-lg">{email}</a></p>}
            <a className="link-accent" href={PINTEREST}>Trestify on Pinterest</a>
            <p className="mt-3 text-sm text-muted">For public corrections, include the product name or page link. Keep personal and order details private.</p>
            <div className="mt-7 border-t border-line pt-6">
              <p className="field-label">Helpful details to include</p>
              <ul className="space-y-2 text-sm text-muted">
                {[
                  "The page URL and the exact sentence or link you are questioning.",
                  "For a product suggestion: the brand, model, and why it belongs in the edit.",
                  "For a privacy request: the approximate date and the nature of the request.",
                  "For an accessibility issue: the device, browser, and what happened.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <div className="surface p-5">
              <h2 className="font-display text-lg font-semibold">Corrections policy</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                If a claim is wrong, we correct the sentence and note the change.
                If a product no longer fits the criteria, it leaves the
                catalogue. We do not quietly edit a page to protect a commission.
              </p>
            </div>
            <div className="surface p-5">
              <h2 className="font-display text-lg font-semibold">Advertising and PR</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Trestify does not sell sponsored posts, paid rankings, or
                guaranteed inclusion. Product samples may be considered for
                review but do not guarantee coverage or a positive note.
              </p>
            </div>
            <div className="surface p-5">
              <h2 className="font-display text-lg font-semibold">Privacy requests</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                The site does not store raw IP addresses. If you are asking about
                analytics or consent, start with the privacy policy, which explains
                what is collected and how to change your choice.
              </p>
              <Link href="/privacy-policy" className="link-accent mt-2 inline-block text-sm">
                Read the privacy policy
              </Link>
            </div>
            <AffiliateDisclosure />
          </div>
        </div>
      </section>
    </div>
  );
}
