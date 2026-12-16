import buyingGuides from "./buying-guides.json";
import type { Guide, Post } from "@/types/content";

export const guides: Guide[] = [...buyingGuides, {
  slug: "winter-evening-outfit",
  title: "Velvet trousers or a sequin skirt?",
  dek: "Start with your shoes and the walk to dinner. Then choose the fabric and length that work with both.",
  category: "Fashion",
  categorySlug: "fashion",
  updatedAt: "2026-12-16",
  readTime: "2 min",
  seoTitle: "Velvet trousers vs a sequin midi skirt for winter evenings",
  seoDescription: "Compare hem length, lining and fit for two winter evening outfits, with a simple way to check measurements against clothes you own.",
  intro: [
    "Try on the shoes you plan to wear. A wide trouser leg that skims the floor in heels can drag on the pavement in flats. A midi skirt leaves more room at the ankle, but the hem may meet the top of a tall boot.",
    "Use a pair of trousers or a skirt you already wear as a reference. Lay it flat, smooth the fabric and measure from the same points shown in the seller’s chart."
  ],
  picks: [
    { productSlug: "black-velvet-wide-leg-trousers", note: "Choose black velvet if you want a softer sheen. Measure the inseam from the crotch seam to the hem and compare it with the selected length. A tucked fine knit keeps the high waist visible." },
    { productSlug: "blencot-silver-sequin-midi-skirt", note: "Choose silver sequins if you want the skirt to catch the light. Check how far the lining extends and where the waistband sits. A plain dark top lets the texture stand out." }
  ],
  criteria: [
    { title: "Room to sit", body: "Compare the waist and hip measurements separately. If the listing gives garment measurements, compare them with your clothes. A body size chart calls for your own measurements instead." },
    { title: "Care after dinner", body: "Read the care instructions before ordering. Consider how often you will wear a piece that needs specialist cleaning or careful storage." }
  ],
  faq: [
    { question: "What if the listing leaves out the inseam?", answer: "Ask the seller for the measurement in your size. The model’s height alone tells you little about where the hem will fall." },
    { question: "Can I wear flats with a midi skirt?", answer: "Yes. Mark the listed skirt length from your waist with a tape measure and check where it falls with your flats on." }
  ],
  closing: "If both pieces fit, choose the one you can wear with a top, shoes and coat already in your wardrobe."
}];

export const posts: Post[] = [{
  slug: "reading-a-beauty-set-label",
  title: "What does a five-piece set actually contain?",
  dek: "A quick way to compare minis, multipacks and full-size products.",
  category: "Beauty",
  updatedAt: "2026-12-16",
  readTime: "1 min",
  seoTitle: "How to compare beauty minis and multipacks",
  seoDescription: "Read the contents list, check individual sizes and compare the exact variant before ordering a beauty set online.",
  intro: "A box of four identical masks and a five-step travel kit answer different questions. One repeats a product. The other gives you a small amount of several products.",
  productSlugs: ["biodance-bio-collagen-real-deep-mask-4-pack", "medicube-pdrn-glow-essentials-mini-5-step-set"],
  blocks: [
    { type: "heading", text: "Count what you will use" },
    { type: "paragraph", text: "Write down the items you would have bought separately. If you only want the cleanser, compare its size with the standalone bottle before giving the rest of the kit any weight." },
    { type: "heading", text: "Read the units twice" },
    { type: "paragraph", text: "Look for the volume of each bottle. A total printed on the box may cover the entire set. Compare milliliters with milliliters and keep single-use items in a separate count." },
    { type: "heading", text: "Check the selected option" },
    { type: "paragraph", text: "Switching a scent, shade or pack size can also change the contents. Read the selected option and the contents list together one last time before checkout." }
  ]
}];
