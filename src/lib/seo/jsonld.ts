import type { Product } from "@/types/product";
import { absoluteUrl, getEditor, getSiteName, getSiteUrl } from "@/lib/env";
import { SITE_DESCRIPTION } from "@/lib/site";
import type { FaqItem } from "@/types/content";

type JsonLd = Record<string, unknown>;

export function organizationJsonLd(): JsonLd {
  const siteName = getSiteName();
  const url = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url,
    description: SITE_DESCRIPTION,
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

// A buying note is a WebPage. There is no verified offer or review.
export function productJsonLd(product: Product): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: product.name,
    description: product.description,
    image: absoluteUrl(product.image),
    url: absoluteUrl(`/products/${product.slug}`),
  };
}

export function faqJsonLd(items: FaqItem[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ question, answer }) => ({
      "@type": "Question", name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

export function itemListJsonLd(products: Product[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.map(({ slug, name }, index) => ({
      "@type": "ListItem", name, position: index + 1, url: absoluteUrl("/products/" + slug),
    })),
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
  const editor = getEditor();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    datePublished,
    dateModified,
    articleSection: section,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: { "@type": editor.type, name: editor.name, url: absoluteUrl("/about") },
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
