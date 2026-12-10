import type { Product } from "@/types/product";
import { getSiteName, getSiteUrl } from "@/lib/env";
import { absoluteUrl } from "@/lib/utils";

type JsonLd = Record<string, unknown>;

export function organizationJsonLd(): JsonLd {
  const siteName = getSiteName();
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url,
    description:
      "Independent editorial product discovery across kitchen, electronics, home, and fitness.",
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/icon.svg"),
    },
  };
}

export function websiteJsonLd(): JsonLd {
  const siteName = getSiteName();
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url,
    potentialAction: {
      "@type": "SearchAction",
      target: `${url}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/**
 * Conservative Product markup. Deliberately omits offers, price,
 * availability, aggregateRating, and review: we never mirror Amazon data.
 * Product rich results may require offers; that is acceptable. Accuracy wins.
 */
export function productJsonLd(product: Product): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: [absoluteUrl(product.image)],
    url: absoluteUrl(`/products/${product.slug}`),
    category: product.category,
    ...(product.brand
      ? { brand: { "@type": "Brand", name: product.brand } }
      : {}),
    ...(product.keywords.length > 0 ? { keywords: product.keywords.join(", ") } : {}),
  };
}

interface ArticleInput {
  title: string;
  description: string;
  path: string;
  datePublished: string;
  dateModified: string;
  section: string;
}

export function articleJsonLd({
  title,
  description,
  path,
  datePublished,
  dateModified,
  section,
}: ArticleInput): JsonLd {
  const siteName = getSiteName();
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    datePublished,
    dateModified,
    articleSection: section,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: { "@type": "Organization", name: siteName },
    publisher: {
      "@type": "Organization",
      name: siteName,
      logo: { "@type": "ImageObject", url: absoluteUrl("/icon.svg") },
    },
    image: [absoluteUrl("/opengraph-image")],
  };
}

export const jsonLdScriptProps = (data: JsonLd) => ({
  type: "application/ld+json",
  dangerouslySetInnerHTML: {
    __html: JSON.stringify(data).replace(/</g, "\\u003c"),
  },
});
