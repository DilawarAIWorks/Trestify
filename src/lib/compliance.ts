export interface ComplianceItem {
  id: string;
  title: string;
  description: string;
  mandatory: boolean;
  reference: string;
}

/**
 * A working checklist, not legal advice and not a promise of Amazon approval.
 * Marketplace rules and programme eligibility vary by country and change over
 * time. Verify current requirements in Amazon Associates Central.
 */
export const COMPLIANCE_ITEMS: ComplianceItem[] = [
  {
    id: "sitewide-disclosure",
    title: "Sitewide affiliate disclosure",
    description:
      "Display 'As an Amazon Associate I earn from qualifying purchases.' in the footer and on the affiliate disclosure page.",
    mandatory: true,
    reference: "Amazon Associates Operating Agreement — disclosure obligations",
  },
  {
    id: "near-link-disclosure",
    title: "Disclosure near affiliate CTAs",
    description:
      "Place a clear contextual disclosure beneath or beside outbound Amazon buttons and inside buying guides, not only in the footer.",
    mandatory: true,
    reference: "FTC Endorsement Guides / Amazon programme policies",
  },
  {
    id: "promotional-properties",
    title: "Declare every promotional property",
    description:
      "Register the website, social profiles, newsletters, and any other property used to promote Amazon links in Amazon Associates Central. Keep URLs current.",
    mandatory: true,
    reference: "Amazon Associates — Promotional Properties",
  },
  {
    id: "no-scraped-prices",
    title: "No mirrored Amazon prices or availability",
    description:
      "Never display cached or scraped Amazon prices, stock states, shipping promises, or countdowns. Send visitors to Amazon for live commercial data.",
    mandatory: true,
    reference: "Amazon Associates Program Policies — pricing and availability",
  },
  {
    id: "no-scraped-ratings",
    title: "No scraped ratings or reviews",
    description:
      "Do not reproduce Amazon star ratings, review counts, or review text. Editorial pros and cons must be original and supportable.",
    mandatory: true,
    reference: "Amazon Associates Program Policies — customer reviews",
  },
  {
    id: "authorized-imagery",
    title: "Authorized product imagery only",
    description:
      "Use original photography, properly licensed assets, or Amazon-authorized API imagery where eligible. Never scrape Amazon listing images.",
    mandatory: true,
    reference: "Amazon Associates Program Policies — images",
  },
  {
    id: "sponsored-nofollow",
    title: "Correct outbound link attributes",
    description:
      "Outbound affiliate links use rel=\"sponsored nofollow noopener\" and route through the tracked /out/[slug] redirect.",
    mandatory: true,
    reference: "SEO and platform best practice",
  },
  {
    id: "accurate-identity",
    title: "Accurate site identity and contact",
    description:
      "About, contact, privacy, and affiliate disclosure pages are live, accurate, and reachable from every page.",
    mandatory: true,
    reference: "Amazon Associates — site quality requirements",
  },
  {
    id: "no-incentives",
    title: "No click incentives or misrepresentation",
    description:
      "Do not pay, reward, or incentivise clicks, and do not describe Amazon products in ways the listing does not support.",
    mandatory: true,
    reference: "Amazon Associates Program Policies",
  },
  {
    id: "trademark-respect",
    title: "Respect Amazon trademarks and branding",
    description:
      "Do not imply Amazon endorsement. Use Amazon marks only as permitted by the current programme guidelines and marketplace rules.",
    mandatory: true,
    reference: "Amazon Associates — trademark guidelines",
  },
  {
    id: "operational-contact",
    title: "Keep the Associates account operational",
    description:
      "Maintain accurate account details, respond to compliance notices, and review the Operating Agreement when Amazon updates it.",
    mandatory: true,
    reference: "Amazon Associates Operating Agreement",
  },
  {
    id: "first-party-analytics",
    title: "Keep analytics privacy-conscious",
    description:
      "No raw IP storage, no third-party geo lookup, no cross-site identifiers. Label outbound clicks as clicks, never as sales or commissions.",
    mandatory: false,
    reference: "Privacy best practice",
  },
  {
    id: "editorial-standards",
    title: "Publish editorial standards",
    description:
      "Explain how products are selected, whether testing occurred, and how affiliate revenue is separated from rankings.",
    mandatory: false,
    reference: "Trust and E-E-A-T best practice",
  },
  {
    id: "human-review-ai",
    title: "Human-review AI-assisted drafts",
    description:
      "AI-generated descriptions and guides remain in DRAFT until a human verifies claims, links, and compliance.",
    mandatory: false,
    reference: "Content quality best practice",
  },
  {
    id: "freshness",
    title: "Show last updated dates",
    description:
      "Display guide and product update dates, and revisit content when inventory or product details change.",
    mandatory: false,
    reference: "SEO freshness best practice",
  },
  {
    id: "broken-link-monitoring",
    title: "Monitor affiliate link health",
    description:
      "Use the admin diagnostics to catch missing images, invalid Amazon URLs, and products that disappear from the sheet.",
    mandatory: false,
    reference: "Operational best practice",
  },
  {
    id: "consent-ga4",
    title: "Consent-gated visitor analytics",
    description:
      "GA4 loads only after explicit consent, and privacy controls allow visitors to change their choice.",
    mandatory: false,
    reference: "Privacy and consent best practice",
  },
  {
    id: "internal-linking",
    title: "Maintain internal linking",
    description:
      "Cross-link products, categories, and buying guides so readers and crawlers can discover the full catalogue.",
    mandatory: false,
    reference: "SEO best practice",
  },
];

export function getComplianceItems(): ComplianceItem[] {
  return COMPLIANCE_ITEMS;
}

export function getComplianceProgress(checked: Record<string, boolean>): {
  mandatoryComplete: number;
  mandatoryTotal: number;
  recommendedComplete: number;
  recommendedTotal: number;
  percent: number;
} {
  const mandatory = COMPLIANCE_ITEMS.filter((item) => item.mandatory);
  const recommended = COMPLIANCE_ITEMS.filter((item) => !item.mandatory);
  const mandatoryComplete = mandatory.filter((item) => checked[item.id]).length;
  const recommendedComplete = recommended.filter((item) => checked[item.id]).length;
  const total = COMPLIANCE_ITEMS.length;
  return {
    mandatoryComplete,
    mandatoryTotal: mandatory.length,
    recommendedComplete,
    recommendedTotal: recommended.length,
    percent: total === 0 ? 0 : Math.round(((mandatoryComplete + recommendedComplete) / total) * 100),
  };
}
