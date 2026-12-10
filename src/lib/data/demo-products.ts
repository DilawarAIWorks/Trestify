import type { Product } from "@/types/product";

/**
 * DEMO FIXTURES — clearly isolated.
 *
 * These fictional products power local development and the DEMO_MODE
 * storefront until Google Sheets + Drive are connected. They are never mixed
 * into a live synced catalog. Brands and product names are intentionally
 * fictional; no Amazon imagery, prices, ratings, or reviews are represented.
 */

const SYNCED_AT = "2026-12-01T09:00:00.000Z";
const TAG = "trestify-20";

function amazonSearch(query: string): string {
  return `https://www.amazon.com/s?k=${encodeURIComponent(query)}&tag=${TAG}`;
}

type DemoInput = Omit<
  Product,
  "id" | "slug" | "additionalImages" | "imageFileId" | "contentHash" | "syncedAt" | "source" | "imageStatus" | "published" | "themeOverride"
> & {
  slug?: string;
  themeOverride?: Product["themeOverride"];
};

function demo(input: DemoInput): Product {
  const slug = input.slug ?? "";
  return {
    ...input,
    slug,
    id: `demo-${slug}`,
    additionalImages: [],
    imageFileId: null,
    themeOverride: input.themeOverride ?? null,
    published: true,
    imageStatus: "demo",
    contentHash: `demo-${slug}`,
    syncedAt: SYNCED_AT,
    source: "demo",
    affiliateUrl: input.affiliateUrl,
  };
}

export const DEMO_PRODUCTS: Product[] = [
  demo({
    slug: "ardent-6-5l-air-fryer",
    name: "Ardent 6.5L Air Fryer",
    brand: "Ardent",
    category: "Kitchen",
    subcategory: "Air Fryers",
    description:
      "A generous, quietly competent air fryer built around a single ceramic-coated basket and two dials. It is designed for households that want crisp edges without another app, another account, or another countertop appliance that beeps for attention.",
    seoTitle: "Ardent 6.5L Air Fryer Review — A Simple, Generous Basket",
    seoDescription:
      "An editorial look at the Ardent 6.5L Air Fryer: a plain-spoken, family-sized air fryer with a ceramic basket, two dials, and a deliberately small feature list.",
    keywords: ["air fryer", "large air fryer", "ceramic basket", "simple kitchen appliance"],
    affiliateUrl: amazonSearch("large ceramic air fryer"),
    image: "/demo/kitchen-air-fryer.svg",
    keyFeatures: [
      "6.5-litre single basket with a removable ceramic-coated tray",
      "Two physical dials for temperature and time",
      "Dishwasher-safe basket and crisper plate",
      "Compact footprint for its capacity",
    ],
    pros: [
      "The dial interface is legible and fast, with no menu diving",
      "A genuinely useful capacity for two to four people",
      "Few crevices, which makes everyday cleaning simpler",
    ],
    cons: [
      "No preheat reminder or preset programmes for people who want guidance",
      "The basket is heavy when full",
    ],
    featured: true,
    lastUpdated: "2026-11-28T10:20:00.000Z",
  }),
  demo({
    slug: "kiln-co-copper-kettle",
    name: "Kiln & Co. Copper Kettle",
    brand: "Kiln & Co.",
    category: "Kitchen",
    subcategory: "Coffee & Espresso",
    description:
      "A stovetop kettle with a low, stable pour and a handle that stays cool long enough to finish a slow morning coffee. The unlacquered copper develops a patina, which is either the point or a reason to look elsewhere.",
    seoTitle: "Kiln & Co. Copper Kettle — A Slow-Pour Stovetop Kettle",
    seoDescription:
      "An editorial review of the Kiln & Co. Copper Kettle: a tactile stovetop pour-over kettle with a counterbalanced handle and unlacquered copper finish.",
    keywords: ["stovetop kettle", "pour over kettle", "copper kettle", "coffee gear"],
    affiliateUrl: amazonSearch("stovetop pour over kettle copper"),
    image: "/demo/kitchen-kettle.svg",
    keyFeatures: [
      "Unlacquered copper body with a hand-finished spout",
      "Counterbalanced handle designed for a controlled pour",
      "Works on gas, electric, and induction hobs",
      "1-litre practical capacity",
    ],
    pros: [
      "The slow pour is easy to control without wrist tension",
      "A warm, tactile object that earns its counter space",
    ],
    cons: [
      "Copper requires occasional polishing if you want it bright",
      "Not the fastest route to a large pot of coffee",
    ],
    featured: false,
    lastUpdated: "2026-11-19T08:15:00.000Z",
  }),
  demo({
    slug: "mazama-pour-over-set",
    name: "Mazama Pour-Over Set",
    brand: "Mazama",
    category: "Kitchen",
    subcategory: "Coffee & Espresso",
    description:
      "A compact pour-over set with a glass carafe, a ceramic dripper, and a reusable stainless filter. It is a gentle way into manual coffee: one ratio, one grind, and no digital display to negotiate with before breakfast.",
    seoTitle: "Mazama Pour-Over Set — A Calm Manual Coffee Starter",
    seoDescription:
      "A considered look at the Mazama Pour-Over Set, a glass-and-ceramic manual coffee kit with a reusable filter and a deliberately simple brewing ritual.",
    keywords: ["pour over coffee", "manual coffee maker", "coffee starter kit", "reusable filter"],
    affiliateUrl: amazonSearch("pour over coffee set glass ceramic"),
    image: "/demo/kitchen-pour-over.svg",
    keyFeatures: [
      "600 ml borosilicate glass carafe",
      "Glazed ceramic dripper with a wide, stable lip",
      "Reusable stainless-steel filter",
      "Cork lid for short-term heat retention",
    ],
    pros: [
      "Simple enough to use well on the first morning",
      "The reusable filter removes the paper-filter restock",
      "Compact enough for a small kitchen shelf",
    ],
    cons: [
      "Glass requires careful handling",
      "The reusable filter lets a little more sediment through than paper",
    ],
    featured: false,
    lastUpdated: "2026-11-14T12:00:00.000Z",
  }),
  demo({
    slug: "hearthstone-chef-knife",
    name: "Hearthstone 8\" Chef's Knife",
    brand: "Hearthstone",
    category: "Kitchen",
    subcategory: "Prep Tools",
    description:
      "A balanced, unfussy chef's knife with a full tang and a gently curved belly. It is the kind of knife that makes prep feel less like a task list and more like part of cooking.",
    seoTitle: "Hearthstone 8-Inch Chef's Knife — Balanced Everyday Prep",
    seoDescription:
      "An editorial review of the Hearthstone 8-inch chef's knife, a balanced full-tang blade designed for everyday vegetable prep and unhurried cooking.",
    keywords: ["chef knife", "8 inch knife", "kitchen prep", "full tang knife"],
    affiliateUrl: amazonSearch("8 inch chef knife full tang"),
    image: "/demo/kitchen-knife.svg",
    keyFeatures: [
      "8-inch high-carbon stainless blade",
      "Full tang with a rounded, non-slip handle",
      "Gently curved belly for rocking cuts",
      "Tapered spine for a lighter feel in the hand",
    ],
    pros: [
      "Balanced just forward of the bolster, which suits long prep sessions",
      "The handle shape is comfortable in both pinch and hammer grips",
    ],
    cons: [
      "High-carbon steel benefits from prompt hand washing and drying",
      "Not a substitute for a proper sharpening routine",
    ],
    featured: false,
    lastUpdated: "2026-11-08T16:45:00.000Z",
  }),

  demo({
    slug: "northbeam-anc-headphones",
    name: "Northbeam ANC Headphones",
    brand: "Northbeam",
    category: "Electronics",
    subcategory: "Audio",
    description:
      "Over-ear headphones with a restrained industrial silhouette, physical controls, and enough passive isolation to make the active mode feel like a bonus rather than a crutch. Tuned for long listening sessions rather than a showroom demo.",
    seoTitle: "Northbeam ANC Headphones — Quiet Hardware for Long Sessions",
    seoDescription:
      "A detailed editorial look at Northbeam ANC Headphones: over-ear noise cancellation with physical controls, replaceable pads, and a calm, durable design.",
    keywords: ["noise cancelling headphones", "over ear headphones", "commuter audio", "replaceable earpads"],
    affiliateUrl: amazonSearch("over ear noise cancelling headphones"),
    image: "/demo/electronics-headphones.svg",
    keyFeatures: [
      "Hybrid active noise cancellation with a passive-isolation baseline",
      "Physical volume, playback, and power controls",
      "Replaceable memory-foam earpads",
      "USB-C charging with a 3.5 mm wired fallback",
    ],
    pros: [
      "Physical controls are easier to use with gloves or on a commute",
      "Replaceable pads extend the useful life of the product",
      "A balanced tuning that does not fatigue over an album",
    ],
    cons: [
      "The case is larger than strictly necessary",
      "No lossless codec support for listeners who need it",
    ],
    featured: true,
    lastUpdated: "2026-11-30T14:10:00.000Z",
  }),
  demo({
    slug: "vector-4k-action-camera",
    name: "Vector 4K Action Camera",
    brand: "Vector",
    category: "Electronics",
    subcategory: "Cameras",
    description:
      "A small, squared-off action camera with a readable rear display and a genuinely useful set of physical buttons. It is pitched at people who want dependable clips from a bike, a trail, or a workbench without learning a cinema menu.",
    seoTitle: "Vector 4K Action Camera — Straightforward Field Footage",
    seoDescription:
      "An editorial review of the Vector 4K Action Camera: a compact action camera with physical controls, a clear rear screen, and a tool-like design.",
    keywords: ["action camera", "4k camera", "bike camera", "compact camera"],
    affiliateUrl: amazonSearch("4k action camera"),
    image: "/demo/electronics-camera.svg",
    keyFeatures: [
      "4K capture at up to 60 fps",
      "Rear touch display with a raised physical record button",
      "Standard tripod thread and replaceable battery",
      "Waterproof housing included",
    ],
    pros: [
      "Physical record button works with cold or wet hands",
      "Standard threads and batteries make it easy to live with",
    ],
    cons: [
      "Low-light footage needs stabilisation and patience",
      "The menu still has more options than most people need",
    ],
    featured: false,
    lastUpdated: "2026-11-22T09:30:00.000Z",
  }),
  demo({
    slug: "lumen-smart-desk-lamp",
    name: "Lumen Smart Desk Lamp",
    brand: "Lumen",
    category: "Electronics",
    subcategory: "Desk Gear",
    description:
      "A desk lamp that treats smart features as a background utility: warm-to-cool tuning, a physical dimmer, and a schedule that survives a router restart. The articulated arm holds its position without theatrics.",
    seoTitle: "Lumen Smart Desk Lamp — Useful Light, Quiet Software",
    seoDescription:
      "An editorial look at the Lumen Smart Desk Lamp, a warm-to-cool LED task light with a physical dimmer, a stable articulated arm, and low-key smart controls.",
    keywords: ["desk lamp", "smart lighting", "task light", "warm cool light"],
    affiliateUrl: amazonSearch("smart desk lamp warm cool light"),
    image: "/demo/electronics-lamp.svg",
    keyFeatures: [
      "Warm-to-cool LED tuning with a physical dimmer",
      "Weighted base and articulated arm",
      "Local schedules that continue without the cloud",
      "USB-C pass-through port",
    ],
    pros: [
      "The physical dimmer makes it usable before setup",
      "A broad, even spread of light for reading and writing",
    ],
    cons: [
      "The app is optional but still wants an account",
      "The inline power brick is bulky under a desk",
    ],
    featured: false,
    lastUpdated: "2026-11-17T11:05:00.000Z",
  }),
  demo({
    slug: "cobalt-65-mechanical-keyboard",
    name: "Cobalt 65 Mechanical Keyboard",
    brand: "Cobalt",
    category: "Electronics",
    subcategory: "Desk Gear",
    description:
      "A compact 65% keyboard with a gasket-mounted plate, hot-swappable switches, and a case that feels heavier than its footprint suggests. Designed for people who type for a living and would rather maintain a tool than replace it.",
    seoTitle: "Cobalt 65 Mechanical Keyboard — A Repairable Daily Driver",
    seoDescription:
      "An editorial review of the Cobalt 65 Mechanical Keyboard: a compact, gasket-mounted board with hot-swappable switches and a substantial aluminium case.",
    keywords: ["mechanical keyboard", "65 percent keyboard", "hot swappable", "desk setup"],
    affiliateUrl: amazonSearch("65 percent mechanical keyboard hot swappable"),
    image: "/demo/electronics-keyboard.svg",
    keyFeatures: [
      "65% layout with arrow keys and a rotary knob",
      "Gasket-mounted aluminium plate",
      "Hot-swappable switch sockets",
      "USB-C and Bluetooth connectivity",
    ],
    pros: [
      "A solid, quiet typing feel without a custom build",
      "Hot-swap sockets make repairs and tuning approachable",
    ],
    cons: [
      "The compact layout asks you to relearn a few shortcuts",
      "Heavier than a travel keyboard",
    ],
    featured: false,
    lastUpdated: "2026-11-11T15:20:00.000Z",
  }),

  demo({
    slug: "fjord-washed-linen-throw",
    name: "Fjord Washed Linen Throw",
    brand: "Fjord",
    category: "Home",
    subcategory: "Textiles",
    description:
      "A stonewashed linen throw with a soft, lived-in hand and a generous size that actually covers a sofa. The colour is dyed through rather than printed, so it will fade gently instead of going patchy.",
    seoTitle: "Fjord Washed Linen Throw — A Soft, Generous Layer",
    seoDescription:
      "An editorial look at the Fjord Washed Linen Throw: a stonewashed linen throw with a relaxed hand, generous dimensions, and a calm, quiet palette.",
    keywords: ["linen throw", "sofa throw", "stonewashed linen", "neutral home textiles"],
    affiliateUrl: amazonSearch("stonewashed linen throw blanket"),
    image: "/demo/home-throw.svg",
    keyFeatures: [
      "100% stonewashed European linen",
      "Generous 130 × 180 cm size",
      "Hand-knotted fringe",
      "Dyed-through colour with a soft, irregular texture",
    ],
    pros: [
      "Breathable in summer and layerable in winter",
      "The size is genuinely useful rather than decorative",
    ],
    cons: [
      "Linen wrinkles; this is a feature, but not everyone agrees",
      "Hand washing extends its life, which is a commitment",
    ],
    featured: true,
    lastUpdated: "2026-11-27T13:40:00.000Z",
  }),
  demo({
    slug: "arco-oak-side-table",
    name: "Arco Oak Side Table",
    brand: "Arco",
    category: "Home",
    subcategory: "Small Furniture",
    description:
      "A round side table in solid oak with a softly tapered leg and a low visual weight. It is small enough for a reading chair and substantial enough to hold a lamp and a cup without wobbling.",
    seoTitle: "Arco Oak Side Table — Small, Solid, Quietly Useful",
    seoDescription:
      "An editorial review of the Arco Oak Side Table: a compact solid-oak side table with a rounded top, tapered legs, and a restrained Scandinavian profile.",
    keywords: ["oak side table", "small side table", "scandinavian furniture", "reading chair table"],
    affiliateUrl: amazonSearch("solid oak round side table"),
    image: "/demo/home-table.svg",
    keyFeatures: [
      "Solid oak top with a rounded edge",
      "Three tapered legs and a low-profile stretcher",
      "Natural hard-wax oil finish",
      "Flat-pack construction with metal inserts",
    ],
    pros: [
      "The proportions suit small rooms without feeling miniature",
      "Solid timber and serviceable fixings",
    ],
    cons: [
      "Oil finishes need occasional reapplication",
      "Not designed as a stool or step",
    ],
    featured: false,
    lastUpdated: "2026-11-20T10:25:00.000Z",
  }),
  demo({
    slug: "terra-hand-thrown-vase",
    name: "Terra Hand-Thrown Vase",
    brand: "Terra",
    category: "Home",
    subcategory: "Ceramics",
    description:
      "A wheel-thrown stoneware vase with a matte clay glaze and a wide, stable shoulder. It looks considered with a single branch and equally settled empty on a shelf.",
    seoTitle: "Terra Hand-Thrown Vase — Matte Stoneware, Quiet Form",
    seoDescription:
      "An editorial look at the Terra Hand-Thrown Vase: a wheel-thrown stoneware vessel with a matte clay glaze and a generous, architectural silhouette.",
    keywords: ["stoneware vase", "hand thrown ceramic", "matte vase", "branch vase"],
    affiliateUrl: amazonSearch("hand thrown stoneware vase matte"),
    image: "/demo/home-vase.svg",
    keyFeatures: [
      "Wheel-thrown stoneware with natural variation",
      "Matte clay glaze inside and out",
      "Watertight interior",
      "Wide base for stable branches",
    ],
    pros: [
      "Each piece has a slightly different profile",
      "Neutral enough to move between rooms",
    ],
    cons: [
      "Variation means the exact glaze pattern will differ",
      "Hand wash only",
    ],
    featured: false,
    lastUpdated: "2026-11-15T09:50:00.000Z",
  }),
  demo({
    slug: "halden-wall-clock",
    name: "Halden Wall Clock",
    brand: "Halden",
    category: "Home",
    subcategory: "Small Furniture",
    description:
      "A quiet quartz wall clock with a brushed aluminium rim, a high-contrast face, and hands that are actually legible from across a room. The sort of object that does its job and then gets out of the way.",
    seoTitle: "Halden Wall Clock — A Legible, Quiet Wall Clock",
    seoDescription:
      "An editorial review of the Halden Wall Clock: a quiet quartz wall clock with a brushed aluminium frame, high-contrast dial, and clean architectural lines.",
    keywords: ["wall clock", "quiet clock", "brushed aluminium clock", "minimal clock"],
    affiliateUrl: amazonSearch("minimal wall clock brushed aluminium"),
    image: "/demo/home-clock.svg",
    keyFeatures: [
      "Silent sweeping quartz movement",
      "Brushed aluminium frame with a matte face",
      "High-contrast hour markers",
      "Single AA battery",
    ],
    pros: [
      "Truly quiet operation for a bedroom or study",
      "Legible without being visually loud",
    ],
    cons: [
      "The aluminium rim shows fingerprints",
      "No second hand, which some people miss",
    ],
    featured: false,
    lastUpdated: "2026-11-06T17:30:00.000Z",
  }),

  demo({
    slug: "stride-carbon-running-shoes",
    name: "Stride Carbon Running Shoes",
    brand: "Stride",
    category: "Fitness",
    subcategory: "Cardio",
    description:
      "A lightweight daily trainer with a carbon plate, a broad forefoot, and a rocker that rewards an easy cadence. Built for tempo days and long runs where the goal is rhythm, not a personal best every time.",
    seoTitle: "Stride Carbon Running Shoes — A Daily Trainer With Rhythm",
    seoDescription:
      "An editorial look at the Stride Carbon Running Shoes: a lightweight daily trainer with a carbon plate, a broad forefoot, and a smooth rocker geometry.",
    keywords: ["running shoes", "carbon plate shoes", "daily trainer", "tempo running"],
    affiliateUrl: amazonSearch("carbon plate running shoes"),
    image: "/demo/fitness-shoes.svg",
    keyFeatures: [
      "Carbon composite plate tuned for daily training",
      "Broad forefoot platform",
      "Breathable engineered knit upper",
      "8 mm drop with a rockered sole",
    ],
    pros: [
      "Feels stable at easy paces, not just at speed",
      "A roomy forefoot without a sloppy heel",
    ],
    cons: [
      "The plate is more comfortable than propulsive for some runners",
      "Outsole rubber is concentrated in high-wear zones",
    ],
    featured: true,
    lastUpdated: "2026-11-29T07:20:00.000Z",
  }),
  demo({
    slug: "forge-adjustable-dumbbells",
    name: "Forge Adjustable Dumbbells",
    brand: "Forge",
    category: "Fitness",
    subcategory: "Strength",
    description:
      "A pair of adjustable dumbbells with a simple dial, a compact cradle, and a handle that feels balanced at every load. They replace a rack's worth of fixed weights without asking you to rebuild your training around an app.",
    seoTitle: "Forge Adjustable Dumbbells — Compact Strength, Simple Dial",
    seoDescription:
      "An editorial review of the Forge Adjustable Dumbbells: a compact dial-adjustable pair with a balanced handle, sturdy cradle, and straightforward weight changes.",
    keywords: ["adjustable dumbbells", "home gym weights", "strength training", "compact gym"],
    affiliateUrl: amazonSearch("adjustable dumbbells pair dial"),
    image: "/demo/fitness-dumbbells.svg",
    keyFeatures: [
      "2.5–24 kg per dumbbell with a single dial",
      "Metal cradle with a low-profile footprint",
      "Knurled steel handle with a balanced centre",
      "Flat sides that do not roll",
    ],
    pros: [
      "Weight changes are fast enough to keep a circuit moving",
      "The compact cradle fits beside a bench",
    ],
    cons: [
      "The longest setting is bulky for some pressing movements",
      "They should not be dropped",
    ],
    featured: false,
    lastUpdated: "2026-11-24T18:00:00.000Z",
  }),
  demo({
    slug: "pulse-recovery-roller",
    name: "Pulse Recovery Roller",
    brand: "Pulse",
    category: "Fitness",
    subcategory: "Recovery",
    description:
      "A vibration recovery roller with four intensity levels and a textured surface that is firm without being punitive. It is designed for the ten minutes after training when consistency matters more than novelty.",
    seoTitle: "Pulse Recovery Roller — A Firm, Simple Recovery Tool",
    seoDescription:
      "An editorial look at the Pulse Recovery Roller: a four-speed vibrating foam roller with a firm textured surface and a simple, repairable design.",
    keywords: ["recovery roller", "vibrating foam roller", "muscle recovery", "post workout"],
    affiliateUrl: amazonSearch("vibrating foam roller"),
    image: "/demo/fitness-roller.svg",
    keyFeatures: [
      "Four vibration levels with a physical control",
      "Firm EVA foam with a shallow texture",
      "USB-C charging and a removable battery pack",
      "Compact 30 cm length for travel",
    ],
    pros: [
      "Firm enough to be useful, not so firm it is distracting",
      "The removable battery is a genuinely repairable choice",
    ],
    cons: [
      "Thirty centimetres is short for larger muscle groups",
      "The highest setting is louder than expected",
    ],
    featured: false,
    lastUpdated: "2026-11-18T08:40:00.000Z",
  }),
  demo({
    slug: "apex-training-watch",
    name: "Apex Training Watch",
    brand: "Apex",
    category: "Fitness",
    subcategory: "Wearables",
    description:
      "A training watch with a purpose-built interval screen, physical buttons, and a battery that lasts long enough to forget about charging. It logs the work and stays out of the way, which is most of what a training watch needs to do.",
    seoTitle: "Apex Training Watch — Buttons, Intervals, Battery",
    seoDescription:
      "An editorial review of the Apex Training Watch: a button-driven training wearable with a dedicated interval screen, a clear display, and long battery life.",
    keywords: ["training watch", "gps watch", "interval timer", "fitness wearable"],
    affiliateUrl: amazonSearch("gps training watch buttons"),
    image: "/demo/fitness-watch.svg",
    keyFeatures: [
      "Five-button layout with a dedicated interval screen",
      "Transflective display that improves in sunlight",
      "Multi-band GPS",
      "Up to 14 days in smartwatch mode",
    ],
    pros: [
      "Physical buttons work with sweaty hands and gloves",
      "The interval screen is quick to reach mid-session",
    ],
    cons: [
      "The companion app is utilitarian rather than polished",
      "No touchscreen for map panning",
    ],
    featured: false,
    lastUpdated: "2026-11-12T06:55:00.000Z",
  }),
];

export function getDemoProductBySlug(slug: string): Product | undefined {
  return DEMO_PRODUCTS.find((product) => product.slug === slug);
}

export const DEMO_PRODUCT_SLUGS = DEMO_PRODUCTS.map((product) => product.slug);
