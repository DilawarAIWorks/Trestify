import type { PrimaryCategorySlug } from "@/types/theme";

export const SITE_DISCLOSURE =
  "As an Amazon Associate I earn from qualifying purchases.";

export const SITE_TAGLINE = "Fewer, better things. Chosen with care.";

export interface NavCategory {
  slug: PrimaryCategorySlug;
  name: string;
  tagline: string;
  navDescription: string;
  accent: string;
  background: string;
  text: string;
  sampleImage: string;
}

export interface NavLink {
  href: string;
  label: string;
}

export const NAV_LINKS: NavLink[] = [
  { href: "/products", label: "The Edit" },
  { href: "/best", label: "Buying Guides" },
  { href: "/blog", label: "Journal" },
  { href: "/about", label: "About" },
];

export const FOOTER_GROUPS: { title: string; links: NavLink[] }[] = [
  {
    title: "Discover",
    links: [
      { href: "/products", label: "All Products" },
      { href: "/category/kitchen", label: "Kitchen" },
      { href: "/category/electronics", label: "Electronics" },
      { href: "/category/home", label: "Home" },
      { href: "/category/fitness", label: "Fitness" },
    ],
  },
  {
    title: "Read",
    links: [
      { href: "/best", label: "Buying Guides" },
      { href: "/blog", label: "Journal" },
      { href: "/search", label: "Search" },
    ],
  },
  {
    title: "Trust",
    links: [
      { href: "/about", label: "About Trestify" },
      { href: "/contact", label: "Contact" },
      { href: "/affiliate-disclosure", label: "Affiliate Disclosure" },
      { href: "/privacy-policy", label: "Privacy Policy" },
    ],
  },
];
