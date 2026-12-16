import Image from "next/image";
import { getEditor } from "@/lib/env";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/navigation/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { ShaderBackdrop } from "@/components/visual/shader-backdrop";
import { AffiliateDisclosure } from "@/components/ui/disclosure";
import { ArrowRightIcon, ShieldIcon } from "@/components/ui/icons";
import { buildMetadata } from "@/lib/seo/metadata";
import { organizationJsonLd } from "@/lib/seo/jsonld";
import { THEMES } from "@/lib/themes/registry";

export const metadata: Metadata = buildMetadata({
  title: "About Trestify — Editorial Standards and How We Choose",
  description:
    "How Trestify researches products, separates affiliate revenue from rankings, handles corrections, and decides what belongs in the catalogue.",
  path: "/about",
  keywords: ["about trestify", "editorial standards", "affiliate transparency"],
});

const PRINCIPLES = [
  {
    title: "Use before praise",
    body: "A product enters a guide because it solves a real problem in ordinary conditions. Our notes compare listing details and brand directions. Unless stated, we have not tested the item in person. We do not invent testing, certifications, or measurements.",
  },
  {
    title: "No paid placement",
    body: "Brands cannot pay to be included, reordered, or described more favorably.",
  },
  {
    title: "Commercial data lives on Amazon",
    body: "Prices, availability, shipping promises, star ratings, and review counts change constantly and belong to the marketplace. We link out instead of mirroring stale or scraped data.",
  },
  {
    title: "Corrections are part of the work",
    body: "If a product changes, a claim is wrong, or a link breaks, the note is updated or removed. Every product page shows its last review date.",
  },
];

export default function AboutPage() {
  const theme = THEMES.global;
  const editor = getEditor();
  return (
    <div className="bg-bg text-ink">
      <JsonLd data={organizationJsonLd()} />
      <section className="hero-shell border-b border-line">
        <ShaderBackdrop
          variant={theme.shader.variant}
          base={theme.shader.base}
          colors={theme.shader.colors}
        />
        <div className="container-page hero-content py-10 md:py-16">
          <Breadcrumbs items={[{ name: "About", path: "/about" }]} includeJsonLd={false} />
          <div className="mt-8 max-w-3xl">
            <p className="kicker">About Trestify</p>
            <h1 className="display-lg mt-4">
              An independent catalogue, built to be trusted.
            </h1>
            <p className="lede mt-4">
              Trestify is an editorial product discovery site. We research everyday products and write down what we found in plain language. The
              catalogue is small on purpose.
            </p>
          </div>
        </div>
      </section>

      <section className="section-tight">
        <div className="container-page grid gap-10 md:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="kicker mb-3">The premise</p>
            <h2 className="display-md max-w-[15ch]">Fewer, better things.</h2>
          </div>
          <div className="editorial-prose">
            <p>
              Most product sites are built to increase the number of decisions a
              reader makes. Trestify is built to reduce them. We would rather
              publish forty careful notes than four thousand pages assembled from
              a feed.
            </p>
            <p>
              Our notes focus on the details that change a decision, from the length of a trouser leg to the number of items in a skincare set. We link to the specific variant whenever possible.
            </p>
            <p>
              Trestify is reader-supported. Outbound links to Amazon are
              affiliate links, disclosed at the point of use and in the footer.
              If you buy through one, the site may earn a commission at no extra
              cost to you. That revenue does not buy a place in the catalogue.
            </p>
          </div>
        </div>
      </section>

      <section className="section-tight border-t border-line">
        <div className="container-page">
          <p className="kicker mb-6">Editorial standards</p>
          <div className="grid gap-4 md:grid-cols-2">
            {PRINCIPLES.map((principle, index) => (
              <div key={principle.title} className="surface p-6">
                <div className="flex items-center gap-2 text-accent">
                  <ShieldIcon className="h-4 w-4" />
                  <span className="font-mono text-xs">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <h2 className="mt-3 font-display text-xl font-semibold">{principle.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{principle.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-tight border-t border-line">
        <div className="container-page grid gap-8 md:grid-cols-2">
          <div>
            <p className="kicker mb-3">What we do not do</p>
            <h2 className="display-md">The short list of refusals.</h2>
            <ul className="mt-5 space-y-3 text-sm text-muted">
              {[
                "We do not mirror Amazon prices, stock states, ratings, or review text.",
                "We do not scrape product photography from listings.",
                "We do not accept payment for a ranking, a badge, or a review.",
                "We distinguish styling illustrations from listing photography.",
                "We do not use countdown timers or fabricated urgency.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="surface-elevated p-6">
            <div className="mb-4 flex items-center gap-3">
              {editor.photo && <Image className="rounded-full object-cover" alt={editor.name} src={editor.photo} width={72} height={72} />}
              <div><h2 className="font-display text-xl font-semibold">{editor.name}</h2>
                {editor.location && <p>{editor.location}</p>}
              </div>
            </div>
            <p className="kicker mb-3">How to read the site</p>
            <p className="text-sm leading-relaxed text-muted">
              A product page contains an editorial note, grounded pros and cons,
              verified variant details, and a disclosed
              outbound link. A buying guide contains criteria, picks, and an FAQ.
              The journal contains essays and field notes. None of these pages
              promises a price, a discount, or a rating.
            </p>
            <AffiliateDisclosure className="mt-5" />
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/affiliate-disclosure" className="btn btn-ghost btn-sm">
                Affiliate disclosure
              </Link>
              <Link href="/contact" className="btn btn-primary btn-sm">
                Contact the desk
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-tight border-t border-line">
        <div className="container-page">
          <div className="surface flex flex-col gap-5 p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <div>
              <p className="kicker mb-2">A living document</p>
              <h2 className="text-2xl font-semibold">These standards can be checked.</h2>
              <p className="body-copy mt-1 max-w-2xl">
                If a product link, size or ingredient looks wrong, send the page and the detail you noticed so we can check it.
              </p>
            </div>
            <Link href="/contact" className="btn btn-primary shrink-0">
              Report a correction
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
