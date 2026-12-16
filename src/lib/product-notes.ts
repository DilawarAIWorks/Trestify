import type { Product } from "@/types/product";
import type { FaqItem } from "@/types/content";
import notes from "./data/product-notes.json";

interface Note {
  asin: string;
  seoTitle: string;
  name: string;
  seoDescription: string;
  description: string;
  heading: string;
  alt: string;
  spec: string;
  body: string;
  pro: string;
  con: string;
  suits: string;
  skip: string;
  faq: FaqItem[];
  note?: string;
  source?: string;
  sizing?: string;
}

const bySlug: Record<string, Note> = notes;
export const notesUpdated = "2026-12-16T00:00:00.000Z";

export function getProductNote(product: Product) {
  const note = bySlug[product.slug];
  // Never carry a shade, size or model across a replacement listing.
  if (!note?.asin || !URL.canParse(product.affiliateUrl)) return undefined;
  const asin = new URL(product.affiliateUrl).pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})(?:\/|$)/)?.[1];
  return asin === note.asin ? note : undefined;
}

export function applyProductNote(product: Product): Product {
  const note = getProductNote(product);
  if (!note) return product;
  const { name, seoTitle, seoDescription, description } = note;
  const primary = product.imageStatus === "missing" ? "/catalogue/" + product.slug + ".webp" : product.image;
  // Sync marks verified listing photography by filename. Keep styling art separate.
  const images = [...new Set([primary, ...product.additionalImages])];
  const listing = images.find(src => src.includes("/listing-"));
  const image = listing ?? primary;
  return {
    ...product, name, seoTitle, seoDescription, description, image,
    additionalImages: images.filter(src => src !== image),
    imageAlt: listing ? name : note.alt,
    lastUpdated: product.lastUpdated > notesUpdated ? product.lastUpdated : notesUpdated,
    keywords: [...new Set([...product.keywords, product.name.replaceAll("colour", "color"), note.heading])],
    keyFeatures: [note.spec, ...product.keyFeatures],
    pros: [note.pro, ...product.pros],
    cons: [note.con, ...product.cons],
  };
}
