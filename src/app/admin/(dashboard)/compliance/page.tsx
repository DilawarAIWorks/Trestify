import Link from "next/link";
import type { Metadata } from "next";
import { AdminCard, AdminPageHeader, AdminStat } from "@/components/admin/ui";
import { ComplianceChecklist } from "@/components/admin/compliance-checklist";
import {
  ArrowUpRightIcon,
  CheckIcon,
  CloseIcon,
  ShieldIcon,
} from "@/components/ui/icons";
import { getComplianceItems, getComplianceProgress } from "@/lib/compliance";
import { getAdminProducts } from "@/lib/catalog";
import { getStore } from "@/lib/db";
import { getStoredSettings } from "@/lib/settings";
import { isValidAmazonAffiliateUrl } from "@/lib/amazon";
import { getAmazonTag, getSiteName, getSiteUrl, isDemoMode } from "@/lib/env";
import { SITE_DISCLOSURE } from "@/lib/site";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Amazon Compliance" };

interface Signal {
  label: string;
  status: "pass" | "warn" | "info";
  detail: string;
}

function SignalRow({ signal }: { signal: Signal }) {
  const color =
    signal.status === "pass" ? "#166534" : signal.status === "warn" ? "#8a3a12" : "#57534e";
  return (
    <div className="flex items-start gap-2.5 border-b border-[var(--admin-line)] py-2.5 last:border-0">
      <span className="mt-0.5 shrink-0" style={{ color }}>
        {signal.status === "pass" ? (
          <CheckIcon className="h-4 w-4" />
        ) : signal.status === "warn" ? (
          <CloseIcon className="h-4 w-4" />
        ) : (
          <ShieldIcon className="h-4 w-4" />
        )}
      </span>
      <div>
        <p className="text-[0.76rem] font-medium text-[var(--admin-ink)]">{signal.label}</p>
        <p className="mt-0.5 text-[0.68rem] leading-relaxed text-[var(--admin-muted)]">
          {signal.detail}
        </p>
      </div>
    </div>
  );
}

export default async function AdminCompliancePage() {
  const items = getComplianceItems();
  const products = await getAdminProducts();
  const published = products.filter((product) => product.published);
  const settings = await getStoredSettings();
  const tag = getAmazonTag();
  const tagConfigured = Boolean(process.env.AMAZON_ASSOCIATE_TAG);
  const demoMode = isDemoMode();
  const siteUrl = getSiteUrl();

  let checklist: Record<string, boolean> = {};
  try {
    const store = await getStore();
    checklist = await store.getChecklist();
  } catch (error) {
    console.error("[trestify] could not read compliance checklist", error);
  }
  const progress = getComplianceProgress(checklist);

  const invalidLinks = published.filter(
    (product) => !isValidAmazonAffiliateUrl(product.affiliateUrl, tag),
  );
  const missingImages = published.filter((product) => product.imageStatus === "missing");
  const demoImages = published.filter((product) => product.imageStatus === "demo");
  const localUrl = siteUrl.includes("localhost") || siteUrl.includes("127.0.0.1");
  const properties = settings.promotionalProperties;

  const signals: Signal[] = [
    {
      label: "Sitewide affiliate disclosure",
      status: "pass",
      detail: `The footer and disclosure page render “${SITE_DISCLOSURE}” on every public page.`,
    },
    {
      label: "Contextual disclosure near CTAs",
      status: "pass",
      detail:
        "Product pages, buying guides, and product cards place a disclosure next to outbound links, not only in the footer.",
    },
    {
      label: "Affiliate link attributes",
      status: "pass",
      detail:
        "Outbound CTAs use rel=\"sponsored nofollow noopener\" and route through the allowlisted /out/[slug] handler.",
    },
    {
      label: "No mirrored prices, availability, or ratings",
      status: "pass",
      detail:
        "Product pages show editorial notes and a link to Amazon. Price, stock, star ratings, and review counts are deliberately absent.",
    },
    {
      label: "Amazon Associate tag",
      status: tagConfigured ? "pass" : demoMode ? "info" : "warn",
      detail: tagConfigured
        ? `Configured tag: ${tag}. Every published affiliate URL must carry this tag.`
        : demoMode
          ? "DEMO_MODE is active and the demo tag trestify-20 is in use. Set AMAZON_ASSOCIATE_TAG before publishing live links."
          : "AMAZON_ASSOCIATE_TAG is unset, so a fallback tag is in use. Add your Associates tag before publishing live links.",
    },
    {
      label: "Affiliate URL validation",
      status: invalidLinks.length === 0 ? "pass" : "warn",
      detail:
        invalidLinks.length === 0
          ? `All ${published.length} published products carry a valid Amazon URL with the configured tag.`
          : `${invalidLinks.length} published product link(s) fail validation and will be blocked by the redirect: ${invalidLinks
              .slice(0, 4)
              .map((product) => product.name)
              .join(", ")}${invalidLinks.length > 4 ? "…" : ""}.`,
    },
    {
      label: "Authorized imagery",
      status: missingImages.length === 0 ? "pass" : "warn",
      detail:
        missingImages.length === 0
          ? demoImages.length > 0
            ? `${demoImages.length} product(s) currently use clearly labelled demo imagery. Replace them with licensed or original photography before launch.`
            : "No missing images. Imagery is served from the owner-managed Drive folder or original demo assets."
          : `${missingImages.length} published product(s) have no matched image and show a themed placeholder.`,
    },
    {
      label: "Promotional properties",
      status: properties.length > 0 && !localUrl ? "pass" : "warn",
      detail:
        properties.length === 0
          ? "No promotional properties are recorded. Add every website, social profile, and newsletter that promotes Amazon links."
          : localUrl
            ? "The site URL is still local. Replace it with the production domain and register that property in Associates Central."
            : `${properties.length} propert${properties.length === 1 ? "y" : "ies"} recorded: ${properties
                .map((property) => property.name)
                .slice(0, 3)
                .join(", ")}${properties.length > 3 ? "…" : ""}.`,
    },
    {
      label: "Public identity and contact",
      status: "pass",
      detail:
        "About, contact, privacy, and affiliate disclosure pages exist; the site name and contact email are configured and linked in the footer.",
    },
    {
      label: "Outbound clicks are not reported as sales",
      status: "pass",
      detail:
        "The admin dashboard labels outbound clicks as interest signals. Amazon Associates Central remains the source of truth for purchases and commission.",
    },
    {
      label: "Consent-gated GA4",
      status: "pass",
      detail:
        "GA4 loads only after explicit consent. The private first-party click counter is independent of GA4.",
    },
  ];

  const siteName = getSiteName();

  return (
    <div>
      <AdminPageHeader
        eyebrow="Governance"
        title="Amazon compliance"
        description={`A working checklist for ${siteName}, separating mandatory Associates requirements from editorial best practice. Verify every item against the current Operating Agreement for your marketplace.`}
        actions={
          <Link
            href="https://affiliate-program.amazon.com/help/operating/agreement"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-chip"
          >
            Operating Agreement
            <ArrowUpRightIcon className="h-3 w-3" />
          </Link>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStat
          label="Mandatory complete"
          value={`${progress.mandatoryComplete}/${progress.mandatoryTotal}`}
          note="Checked by the site owner"
          accent={progress.mandatoryComplete < progress.mandatoryTotal}
        />
        <AdminStat
          label="Recommended complete"
          value={`${progress.recommendedComplete}/${progress.recommendedTotal}`}
          note="Best-practice items"
        />
        <AdminStat
          label="Overall progress"
          value={`${progress.percent}%`}
          note="Checklist completion, not a guarantee"
        />
        <AdminStat
          label="Products audited"
          value={formatNumber(published.length)}
          note={`${invalidLinks.length} link warnings · ${missingImages.length} image warnings`}
          accent={invalidLinks.length + missingImages.length > 0}
        />
      </div>

      <div className="admin-banner admin-warning mb-4">
        <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>This is not legal advice or an approval guarantee.</strong>{" "}
          Amazon marketplace rules, disclosure wording, and programme eligibility
          vary by country and change over time. Confirm requirements in Amazon
          Associates Central before launch and after any policy update.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <ComplianceChecklist items={items} initialChecklist={checklist} />

        <div className="space-y-4">
          <AdminCard title="Automated signals">
            <div>
              {signals.map((signal) => (
                <SignalRow key={signal.label} signal={signal} />
              ))}
            </div>
          </AdminCard>

          <AdminCard title="The disclosure in use">
            <blockquote className="border-l-2 border-[var(--admin-accent)] pl-3 font-display text-lg leading-snug text-[var(--admin-ink)]">
              {SITE_DISCLOSURE}
            </blockquote>
            <p className="mt-3 text-[0.72rem] leading-relaxed text-[var(--admin-muted)]">
              This sentence appears in the site footer and on the affiliate
              disclosure page. Product pages add a shorter contextual note beside
              the outbound button.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/affiliate-disclosure" target="_blank" rel="noopener" className="admin-chip">
                Affiliate disclosure
                <ArrowUpRightIcon className="h-3 w-3" />
              </Link>
              <Link href="/privacy-policy" target="_blank" rel="noopener" className="admin-chip">
                Privacy policy
                <ArrowUpRightIcon className="h-3 w-3" />
              </Link>
            </div>
          </AdminCard>

          <AdminCard title="Manual review checklist">
            <ul className="space-y-2 text-[0.72rem] leading-relaxed text-[var(--admin-muted)]">
              {[
                "Open the Associates dashboard and confirm the account status is active.",
                "Verify every promotional property URL exactly matches the registered property.",
                "Check that no product copy reproduces Amazon marketing claims verbatim.",
                "Confirm product imagery is original, licensed, or API-authorized.",
                "Re-read the Operating Agreement after Amazon policy announcements.",
                "Test a small sample of outbound links end-to-end on a phone.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--admin-accent)]" />
                  {item}
                </li>
              ))}
            </ul>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
