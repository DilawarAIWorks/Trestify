import type { Guide, Post } from "@/types/content";

/**
 * DEMO EDITORIAL FIXTURES — isolated behind DEMO_MODE.
 * The buying guides and journal posts are original demo copy that reference
 * the fictional demo catalogue. They are replaced by real editorial content
 * managed by the site owner before launch.
 */

export const DEMO_GUIDES: Guide[] = [
  {
    slug: "best-kitchen-cooking-tools",
    title: "The Kitchen Tools Worth Keeping",
    dek: "Four unglamorous workhorses that make everyday cooking calmer — and the criteria we use before recommending any of them.",
    category: "Kitchen",
    categorySlug: "kitchen",
    updatedAt: "2026-12-02",
    readTime: "8 min read",
    seoTitle: "The Kitchen Tools Worth Keeping — A Trestify Buying Guide",
    seoDescription:
      "A considered kitchen buying guide covering air fryers, chef's knives, pour-over coffee, and stovetop kettles, with the criteria we use before recommending a tool.",
    intro: [
      "The most useful kitchen purchases are rarely the most exciting ones. They are the knife that still feels balanced after twenty minutes of prep, the kettle that pours without a wobble, the appliance that does not need a manual to start dinner.",
      "This guide is built around a simple filter: would we keep using it after the novelty wore off? Each pick below earns its place through ergonomics, repairability, cleaning effort, and the small details that only show up in daily use.",
    ],
    picks: [
      {
        productSlug: "hearthstone-chef-knife",
        note: "The first upgrade we would make in almost any kitchen. A balanced 8-inch blade covers most prep, and the full tang makes it a tool rather than a disposable.",
      },
      {
        productSlug: "ardent-6-5l-air-fryer",
        note: "Chosen for the opposite of feature creep: two dials, one basket, and a capacity that is actually useful for a household. It is easy to clean, which matters more than any preset.",
      },
      {
        productSlug: "kiln-co-copper-kettle",
        note: "A kettle for people who enjoy the pour. It is not the fastest option, but the counterbalanced handle makes a slow morning coffee feel intentional.",
      },
      {
        productSlug: "mazama-pour-over-set",
        note: "A gentle entry into manual coffee. The reusable filter and simple glass carafe keep the ritual small and the counter uncluttered.",
      },
    ],
    criteria: [
      {
        title: "Cleaning effort",
        body: "If a tool takes longer to disassemble than it takes to use, it will not survive a busy week. We favour few crevices, dishwasher-safe parts where sensible, and finishes that do not demand special care.",
      },
      {
        title: "Ergonomics before features",
        body: "A comfortable handle, a legible dial, and a stable base matter more than a tenth preset. We look for controls that work with wet hands and a tired brain.",
      },
      {
        title: "Repairability and consumables",
        body: "Filters, seals, batteries, and blades should be replaceable. A product that can be maintained is a better long-term purchase than one sealed shut for a marginally sleeker profile.",
      },
      {
        title: "Honest capacity",
        body: "A 6.5-litre basket should hold a useful meal for a real household, not a test-lab portion. We favour sizing that reflects how people actually cook.",
      },
    ],
    faq: [
      {
        question: "Do you test every product you recommend?",
        answer:
          "In this demo catalogue, products are fictional fixtures used to exercise the storefront. In production, every guide must reflect the editorial process documented on our About page — hands-on use where possible, and clearly labelled research where not.",
      },
      {
        question: "Why don't you show prices?",
        answer:
          "Prices change constantly and vary by marketplace. Amazon is the authoritative source for price and availability. We link out and disclose the affiliate relationship instead of mirroring stale data.",
      },
      {
        question: "How often are guides updated?",
        answer:
          "The editorial team reviews guides when the catalogue changes, when a product is discontinued, or when enough time has passed that the advice deserves a fresh look. Each guide shows its last updated date.",
      },
    ],
    closing:
      "A good kitchen is not a showroom. It is a set of tools that fit your hands, your space, and the way you actually cook on a Tuesday. Start with one thing you will use weekly, and let the rest wait.",
  },
  {
    slug: "best-audio-desk-setup",
    title: "A Desk Setup That Earns Its Quiet",
    dek: "Audio, light, and input tools for focused work — chosen for longevity, physical controls, and the absence of software theatre.",
    category: "Electronics",
    categorySlug: "electronics",
    updatedAt: "2026-12-01",
    readTime: "7 min read",
    seoTitle: "A Quiet Desk Setup — Audio, Light, and Input Buying Guide",
    seoDescription:
      "A focused desk-setup buying guide covering noise-cancelling headphones, a mechanical keyboard, a smart task lamp, and a compact action camera, with editorial criteria.",
    intro: [
      "A desk is a toolbench for thought. The best equipment for it is the equipment you stop noticing: headphones that remove the room without adding pressure, a keyboard that feels consistent at 4 p.m. and 11 p.m., a lamp that lights the page rather than the camera.",
      "We are sceptical of desks that look designed but work badly. This edit favours physical controls, replaceable parts, and software that can be ignored after setup.",
    ],
    picks: [
      {
        productSlug: "northbeam-anc-headphones",
        note: "Over-ear isolation with real buttons and replaceable pads. The tuning is calm enough for a full workday, and the wired fallback keeps it useful on a plane.",
      },
      {
        productSlug: "cobalt-65-mechanical-keyboard",
        note: "A compact board with a gasket mount and hot-swap sockets. It feels substantial without becoming a hobby, and it can be repaired instead of replaced.",
      },
      {
        productSlug: "lumen-smart-desk-lamp",
        note: "A task lamp first and a smart lamp second. The physical dimmer works before the app does, and the schedules keep running if the cloud does not.",
      },
      {
        productSlug: "vector-4k-action-camera",
        note: "Included as the exception: a camera for documenting work away from the desk. Physical record controls make it useful with gloves, and standard threads make it easy to mount.",
      },
    ],
    criteria: [
      {
        title: "Controls you can find by feel",
        body: "A physical volume wheel or a raised record button is more reliable than a gesture when you are concentrating. We favour interfaces that do not require looking away from the work.",
      },
      {
        title: "A quiet default state",
        body: "The best desk gear is unobtrusive when idle. No blinking status lights, no fan whine, no app notification asking you to complete a profile.",
      },
      {
        title: "Service life",
        body: "Replaceable earpads, hot-swappable switches, standard tripod threads, and removable batteries all extend the useful life of an object. We weight these heavily.",
      },
      {
        title: "Software humility",
        body: "If the app disappeared tomorrow, would the hardware still work? If the answer is no, the product carries a risk we are not willing to recommend without a clear warning.",
      },
    ],
    faq: [
      {
        question: "Do these products work together?",
        answer:
          "They are independent tools rather than an ecosystem. That is intentional: you can adopt one piece without a subscription or a hub. The keyboard and headphones both use USB-C, which keeps the cable drawer small.",
      },
      {
        question: "Is noise cancellation safe for all-day use?",
        answer:
          "Active noise cancellation is a comfort feature, not a medical one. If you need to hear an alarm or a colleague, use a transparency mode or take the headphones off. This guide does not make health claims.",
      },
      {
        question: "Why include an action camera in a desk guide?",
        answer:
          "Because a working desk increasingly includes documentation: filming a repair, recording a prototype, or capturing a field test. The Vector is here for its physical controls and standard mounting, not its spec sheet.",
      },
    ],
    closing:
      "The goal is not a perfect desk. It is a desk that lets you begin work without a negotiation. Buy the piece that removes the most friction, and leave the rest on the wish list.",
  },
  {
    slug: "best-quiet-home-upgrades",
    title: "Quiet Upgrades for a Calmer Home",
    dek: "Four small objects that change how a room feels without demanding a renovation — and what we look for in materials that age well.",
    category: "Home",
    categorySlug: "home",
    updatedAt: "2026-11-26",
    readTime: "6 min read",
    seoTitle: "Quiet Home Upgrades — Textiles, Ceramics, Lighting & Oak",
    seoDescription:
      "A calm-home buying guide covering a washed linen throw, hand-thrown vase, solid oak side table, and silent wall clock, with material and proportion criteria.",
    intro: [
      "A calmer room is usually a composition of small decisions rather than a single statement piece. The weight of a throw, the curve of a vase, the distance between a side table and a chair: these are the details that decide whether a room feels settled.",
      "This guide focuses on objects with honest materials and generous negative space. None of them require a renovation, and all of them should still look right after the trend cycle has moved on.",
    ],
    picks: [
      {
        productSlug: "fjord-washed-linen-throw",
        note: "A generous stonewashed linen throw that gets softer with use. The size is the point: it covers a sofa properly and still works folded at the end of a bed.",
      },
      {
        productSlug: "terra-hand-thrown-vase",
        note: "A matte stoneware vessel with enough presence to stand alone and enough restraint to hold a single branch. The variation between pieces is part of the value.",
      },
      {
        productSlug: "arco-oak-side-table",
        note: "Solid oak, tapered legs, and a low visual weight. It fits beside a reading chair without making the corner feel crowded.",
      },
      {
        productSlug: "halden-wall-clock",
        note: "A silent, legible clock with a brushed aluminium rim. It is the kind of object that quietly fixes a room's sense of order.",
      },
    ],
    criteria: [
      {
        title: "Material honesty",
        body: "Solid timber, stoneware, and washed linen are allowed to look like themselves. We avoid veneers that pretend to be solid and finishes that hide the material's character.",
      },
      {
        title: "Proportion over size",
        body: "A small room does not need small furniture so much as well-proportioned furniture. We look at height relative to a chair, diameter relative to a walkway, and visual weight relative to the wall.",
      },
      {
        title: "Patina, not deterioration",
        body: "The best materials improve with use: linen softens, oak deepens, copper develops a warm surface. We distinguish that from finishes that chip or peel.",
      },
      {
        title: "Maintenance you will actually do",
        body: "An oiled oak table is a reasonable commitment; a hand-wash-only throw is a smaller one. We are honest about the upkeep each object asks for.",
      },
    ],
    faq: [
      {
        question: "Is linen appropriate for year-round use?",
        answer:
          "Linen is breathable and temperature-regulating, which makes it useful across seasons. A single washed linen layer works in summer; in winter, it layers well over a heavier blanket.",
      },
      {
        question: "How do I choose a side table height?",
        answer:
          "For a reading chair, the tabletop should sit roughly level with the chair arm or slightly below. For a sofa, aim for a surface you can reach without leaning forward. Measure the chair before the room.",
      },
      {
        question: "Why a silent clock?",
        answer:
          "A ticking clock is a small sound that becomes large in a quiet room. A sweeping quartz movement removes it without requiring a smart device or a subscription.",
      },
    ],
    closing:
      "Start with the object you touch most often. A throw, a cup, a table under your hand: calm is built through contact, not through a mood board.",
  },
  {
    slug: "best-home-gym-starter-kit",
    title: "The Home Gym Starter Kit",
    dek: "Four pieces that cover strength, cardio, recovery, and tracking without turning a spare room into a equipment showroom.",
    category: "Fitness",
    categorySlug: "fitness",
    updatedAt: "2026-11-24",
    readTime: "7 min read",
    seoTitle: "Home Gym Starter Kit — Strength, Cardio, Recovery & Tracking",
    seoDescription:
      "A practical home-gym buying guide covering adjustable dumbbells, a daily running shoe, a recovery roller, and a button-driven training watch.",
    intro: [
      "A home gym works when it reduces the distance between intention and action. That usually means fewer pieces, better pieces, and a layout that does not require moving furniture before every session.",
      "This starter edit covers the four jobs most home training programmes need: resistance, conditioning, recovery, and a way to keep track of the work. It is deliberately small. Add specialist equipment only when a specific goal demands it.",
    ],
    picks: [
      {
        productSlug: "forge-adjustable-dumbbells",
        note: "A compact pair with a fast dial and a balanced handle. They cover most strength work and replace a rack of fixed weights in a small room.",
      },
      {
        productSlug: "stride-carbon-running-shoes",
        note: "A daily trainer that feels stable at easy paces, not just at speed. The broad forefoot and rocker suit steady conditioning work.",
      },
      {
        productSlug: "pulse-recovery-roller",
        note: "A firm vibration roller with a removable battery. It is a small consistency tool, not a miracle cure, and that is exactly why it earns a place.",
      },
      {
        productSlug: "apex-training-watch",
        note: "Physical buttons, a dedicated interval screen, and a battery that lasts. It logs the work without asking you to manage another dashboard.",
      },
    ],
    criteria: [
      {
        title: "Setup friction",
        body: "If a piece takes more than a minute to prepare, it will lose to a busy evening. We favour fast adjustment, clear storage, and a footprint that does not dominate the room.",
      },
      {
        title: "Useful load, not headline load",
        body: "An adjustable dumbbell that jumps in awkward increments is less useful than one with a sensible range. We look at the increments people actually train with.",
      },
      {
        title: "Durability under repetition",
        body: "Home equipment lives with you. We favour repairable batteries, replaceable parts, and materials that tolerate daily handling without cosmetic decline.",
      },
      {
        title: "A reason to keep the data small",
        body: "A training watch should answer three questions: what did I do, how hard was it, and am I recovering? Anything beyond that is optional.",
      },
    ],
    faq: [
      {
        question: "Can a home gym replace a commercial gym?",
        answer:
          "For many people, a small setup covers most of a general strength and conditioning programme. If you need heavy barbell work, specialized machines, or coaching, a gym membership may still be the better use of money.",
      },
      {
        question: "Do I need a carbon-plated shoe for a home treadmill?",
        answer:
          "No. The Stride is included as a versatile daily trainer, not a requirement. A comfortable, stable shoe that suits your gait is more important than a plate.",
      },
      {
        question: "How much space does this kit need?",
        answer:
          "A clear floor area of roughly two by two metres is enough for the dumbbells, a bench or mat, and the recovery work. The watch and roller take almost no space.",
      },
    ],
    closing:
      "The best home gym is the one you walk into without negotiating with yourself. Buy for the session you will actually do, not the athlete you might become.",
  },
];

export const DEMO_POSTS: Post[] = [
  {
    slug: "how-we-choose-products",
    title: "How We Choose Products",
    dek: "The editorial filter behind every Trestify recommendation: usefulness, longevity, honesty, and a bias toward fewer, better things.",
    category: "Editorial standards",
    updatedAt: "2026-11-30",
    readTime: "5 min read",
    seoTitle: "How Trestify Chooses Products — Editorial Standards",
    seoDescription:
      "Our editorial process for choosing affiliate products: what we look for, what disqualifies a product, and how we separate research from hands-on testing.",
    intro:
      "Every recommendation on Trestify begins with a question we ask before we look at a product page: what job is this object actually doing in someone's day?",
    blocks: [
      {
        type: "paragraph",
        text: "Product discovery is easy to fake. A spreadsheet, a scraped image, and a confident paragraph can look like an editorial business. We want the opposite: a small catalogue where the reason for each recommendation is visible, the limitations are stated, and the affiliate relationship never changes the ranking.",
      },
      { type: "heading", text: "The four filters" },
      {
        type: "list",
        items: [
          "Usefulness: does it solve a recurring, real problem rather than a imagined one?",
          "Longevity: can it be maintained, repaired, or at least lived with for years?",
          "Ergonomics: does it work with a human body, including one that is tired or in a hurry?",
          "Honesty: are the claims supportable without inventing a price, a review, or a test result?",
        ],
      },
      {
        type: "paragraph",
        text: "A product does not need to score perfectly on all four. It needs to be clearly good at something that matters, and clearly honest about what it is not. A beautiful kettle that is miserable to pour does not belong here; neither does a powerful appliance that cannot be cleaned.",
      },
      { type: "heading", text: "What disqualifies a product" },
      {
        type: "paragraph",
        text: "We do not feature products with unverifiable health claims, products whose affiliate link cannot be validated, or listings that rely on counterfeit-adjacent branding. We do not scrape Amazon images or copy listing copy. If a manufacturer cannot provide usable imagery or a legitimate data source, the product waits.",
      },
      {
        type: "quote",
        text: "The affiliate link is how the site is funded. It is not the reason a product is here. If those two things ever become the same decision, the edit has failed.",
      },
      { type: "heading", text: "Research is labelled as research" },
      {
        type: "paragraph",
        text: "In the demo catalogue, products are fictional fixtures. In production, each guide will state whether a recommendation is based on hands-on use, a review of manufacturer documentation, or a synthesis of credible third-party reporting. We would rather say 'we have not tested this' than imply an authority we have not earned.",
      },
      {
        type: "paragraph",
        text: "This is slower than publishing everything at once. It is also the only way to build a catalogue that people can trust twice.",
      },
    ],
  },
  {
    slug: "why-we-never-show-amazon-prices",
    title: "Why We Never Mirror Amazon Prices",
    dek: "Prices change, marketplaces differ, and stale data breaks trust. Here is why the button always says 'View on Amazon' rather than a number.",
    category: "Compliance & trust",
    updatedAt: "2026-11-21",
    readTime: "4 min read",
    seoTitle: "Why Trestify Never Shows Amazon Prices or Ratings",
    seoDescription:
      "An explanation of our Amazon Associates compliance approach: no mirrored prices, no scraped ratings or reviews, and a tracked outbound link to the live listing.",
    intro:
      "If you have ever clicked a price on a shopping site and landed on a very different number, you already understand the problem. Static price data ages badly, and affiliate sites are especially prone to letting it.",
    blocks: [
      {
        type: "paragraph",
        text: "Amazon prices vary by marketplace, account, promotion, and the hour of the day. A cached number can be wrong before the page finishes rendering. Rather than imply a precision we cannot maintain, Trestify sends every purchase decision to the listing itself, where price, availability, shipping, and seller are authoritative.",
      },
      { type: "heading", text: "No scraped reviews or star ratings either" },
      {
        type: "paragraph",
        text: "Amazon product reviews belong to Amazon and the reviewers who wrote them. Copying them onto an affiliate site is both a compliance risk and a poor reader experience. Our guides contain our own editorial reasoning; they do not borrow Amazon's social proof.",
      },
      {
        type: "paragraph",
        text: "The same applies to imagery. We use original photography, licensed assets, or an Amazon-authorized API where eligible — never scraped listing photos. In the demo catalogue, all product imagery is original placeholder illustration, clearly labelled as fixture data.",
      },
      { type: "heading", text: "What our click tracking does — and does not — measure" },
      {
        type: "paragraph",
        text: "Our first-party analytics record an outbound click and approximate country from Cloudflare's edge. They cannot tell us whether you bought something. Qualifying purchases and commissions are reported only in Amazon Associates Central. We do not merge those two datasets or claim that a click is a sale.",
      },
      {
        type: "quote",
        text: "A trustworthy affiliate site is explicit about the limits of its own data. The number on our dashboard is an outbound click, not a commission.",
      },
      { type: "heading", text: "The disclosure is not a footnote" },
      {
        type: "paragraph",
        text: "As an Amazon Associate we earn from qualifying purchases. That sentence appears in the footer, on the affiliate disclosure page, and next to the outbound button. It is a condition of participating in the programme, but it is also simply the honest way to run the site.",
      },
    ],
  },
  {
    slug: "a-calmer-way-to-shop-for-your-home",
    title: "A Calmer Way to Shop for Your Home",
    dek: "A short argument for buying one considered object instead of five almost-right ones — and how to tell the difference.",
    category: "Home",
    updatedAt: "2026-11-12",
    readTime: "4 min read",
    seoTitle: "A Calmer Way to Shop for Your Home — Fewer, Better Objects",
    seoDescription:
      "An editorial essay on buying fewer, better home objects: how to judge proportion, material honesty, maintenance, and the difference between styling and living.",
    intro:
      "The fastest way to make a room feel worse is to fill it with things that almost work. The almost-right lamp, the almost-right chair, the vase that is nearly the right height. They accumulate into visual noise.",
    blocks: [
      {
        type: "paragraph",
        text: "A calmer approach starts with noticing the job an object has to do. A side table needs to be the right height for the chair, stable enough for a cup, and visually quiet enough that it does not compete with the person sitting beside it. Everything else is secondary.",
      },
      { type: "heading", text: "Buy for the room you have" },
      {
        type: "paragraph",
        text: "Interior photographs are composed for the camera. Real rooms have radiators, awkward corners, and a chair that has to double as a drying rack. An object that suits your actual room will always look better than one that suits a photograph of a different room.",
      },
      {
        type: "list",
        items: [
          "Measure the walkway before the table.",
          "Hold the textile against the sofa in daylight.",
          "Check whether the finish will improve or deteriorate with use.",
          "Ask what maintenance you will realistically do.",
        ],
      },
      { type: "heading", text: "Let one object carry the room" },
      {
        type: "paragraph",
        text: "A room usually needs one object with presence and several with restraint. If everything is a statement, nothing is. Choose the piece you want people to notice, then let the rest be quiet.",
      },
      {
        type: "quote",
        text: "Calm is not a style. It is the absence of small, daily friction.",
      },
      {
        type: "paragraph",
        text: "This is why our home edit is small. It is easier to recommend four objects we can explain than forty we cannot. The point is not minimalism as an aesthetic; it is a room that asks less of you every time you walk into it.",
      },
    ],
  },
];

export function getDemoGuideBySlug(slug: string): Guide | undefined {
  return DEMO_GUIDES.find((guide) => guide.slug === slug);
}

export function getDemoPostBySlug(slug: string): Post | undefined {
  return DEMO_POSTS.find((post) => post.slug === slug);
}
