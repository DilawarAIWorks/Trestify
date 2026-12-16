export interface GuidePick {
  productSlug: string;
  note: string;
}

export interface GuideCriterion {
  title: string;
  body: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Guide {
  slug: string;
  title: string;
  dek: string;
  category: string;
  categorySlug: string;
  updatedAt: string;
  readTime: string;
  seoTitle: string;
  seoDescription: string;
  intro: string[];
  picks: GuidePick[];
  criteria: GuideCriterion[];
  faq: FaqItem[];
  closing: string;
}

export type PostBlockType = "paragraph" | "heading" | "quote" | "list";

export interface PostBlock {
  type: PostBlockType;
  text?: string;
  items?: string[];
}

export interface Post {
  slug: string;
  title: string;
  dek: string;
  category: string;
  updatedAt: string;
  readTime: string;
  seoTitle: string;
  seoDescription: string;
  intro: string;
  productSlugs?: string[];
  blocks: PostBlock[];
}
