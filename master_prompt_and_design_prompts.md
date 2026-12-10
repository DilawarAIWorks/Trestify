# Master Project Prompt & Category-Diverse Design System Prompts

This document contains two production-ready parts for building an AI-powered, SEO-first Amazon Affiliate Product Discovery platform:

1. **Updated Master Project Prompt** — Includes verified 2026 hosting architecture, full Google Drive + Google Sheets synchronization, Amazon Associates compliance, private click/geo analytics, category-diverse theming, and a mandatory **`plan.md` checkpoint & resume-on-interruption protocol**.
2. **Curated 6-Site Design System & Copy-Paste Design Prompts** — Grounded in verified templates, components, shaders, type pairings, CTA patterns, and footer styles sourced from [Scrolltide](https://scrolltide.co), [Scrolltide Components](https://scrolltide.co/components), [Scrolltide Shaders](https://scrolltide.co/shaders), [Fontshare](https://www.fontshare.com/pairs), [CTA.gallery](https://cta.gallery), and [Footer Design](https://footer.design).

---

# PART 1: UPDATED MASTER PROJECT PROMPT — AI-POWERED AMAZON AFFILIATE STORE

## Role
Act as a senior full-stack engineer, software architect, SEO specialist, UI/UX design engineer, automation engineer, and Amazon Associates compliance researcher.

Build a production-ready, SEO-focused Amazon affiliate product discovery website with:
- A **category-diverse theme architecture** where the global editorial storefront and each product category (Kitchen, Electronics, Home, Fitness, plus extensible presets) has its own distinct, category-authentic visual theme, typography, motion language, shader backdrop, CTA style, and footer treatment.
- An **automated Google Drive + Google Sheets product management system**.
- A **private, secure analytics & admin dashboard** with outbound click tracking and privacy-conscious geographic attribution.

Your objective is to create a real, commercial-ready affiliate business platform that starts with minimal infrastructure costs, scales smoothly, ranks organically in Google Search, and never looks like a generic AI template. Do not stop at a frontend mockup—build the functional application, integrations, backend, database, analytics, tests, and deployment configuration.

---

## 0. MANDATORY EXECUTION & RESUME PROTOCOL (`plan.md`)
**CRITICAL — READ THIS FIRST BEFORE WRITING CODE:**
1. This project is governed by `plan.md` in the repository root.
2. **At the start of every session (or after any interruption/timeout/context reset):**
   - Immediately open and read `plan.md`.
   - Inspect the `Resume & Handoff State` block at the top of `plan.md` and scan for the first unchecked `- [ ]` milestone.
   - Verify existing files in the workspace against the last checked `- [x]` milestone so you never overwrite working code or redo completed work.
   - Resume execution directly from the first incomplete task.
3. **Upon completing each milestone:**
   - Run the milestone's verification check (build, typecheck, lint, or test).
   - Update `plan.md` immediately: change `- [ ]` to `- [x]`, update the `Resume & Handoff State` block (Current Phase, Last Completed Milestone, Next Action, Modified Files), and append a concise row to the `Checkpoint Log`.
   - Never mark a milestone `[x]` unless the code is written and verified.
4. **If blocked (e.g., missing Google Cloud credentials, Amazon Associate tag, or live domain):**
   - Implement the complete integration code, mock/demo fallback mode, and `.env.example`.
   - Record the exact blocker in `plan.md` under `Active Blockers` and proceed to the next unblocked milestone rather than stalling.

---

## 1. CORE BUSINESS CONCEPT
Build an Amazon affiliate product discovery website where products are organized into visually distinct categories.

Visitors can:
- Browse all curated products from the editorial homepage.
- Explore category-themed storefronts (`/category/kitchen`, `/category/electronics`, `/category/home`, `/category/fitness`, and dynamic Sheet-driven categories).
- Search and filter products instantaneously.
- View SEO-rich individual product pages (`/products/[slug]`).
- Read original buying guides, comparisons, and editorial content (`/best/[slug]`, `/blog/[slug]`).
- Click compliant affiliate CTAs that route through tracked outbound redirects (`/out/[slug]`) to Amazon.

The website owner manages inventory primarily through **Google Drive** (images) and **Google Sheets** (product catalog), with automatic and manual synchronization.

---

## 2. TECHNOLOGY STACK & COMMERCIAL-SAFE HOSTING
### Frontend & Core Framework
- **Next.js (App Router)** (latest supported release)
- **TypeScript** (strict mode)
- **Tailwind CSS** + CSS Custom Properties (`data-theme` token switching)
- **Framer Motion** (purposeful, GPU-accelerated micro-interactions, respecting `prefers-reduced-motion`)
- **Fontshare** commercial-free web fonts (loaded via Fontshare CDN or self-hosted `.woff2` with `font-display: swap`)
- **SSR / SSG / ISR** where appropriate for Core Web Vitals and SEO

### Hosting & Commercial Compliance (Verified 2026 Baseline)
- **Do NOT deploy a commercial affiliate site on Vercel Hobby.** Vercel's Terms of Service explicitly restrict the Hobby plan to personal, non-commercial use and allow account suspension for commercial usage (commercial use on Vercel requires Pro at $20/mo/seat).
- **Recommended Primary Hosting: Cloudflare Workers (via `@opennextjs/cloudflare` or Cloudflare's recommended Next.js Workers adapter)**
  - **Commercial use:** Permitted on the Workers Free tier.
  - **Free quotas:** 100,000 Worker requests/day, unlimited static asset bandwidth, 10ms CPU/invocation (I/O wait does not count toward CPU time).
  - **Scaling path:** Workers Paid is **$5/month** (10M requests/month, 30s CPU/invocation) — no per-seat penalty.
  - **Bundled Data & Media Edge Stack:**
    - **Cloudflare D1** (SQLite at the edge, free tier) for custom click events, aggregated geo analytics, and sync logs.
    - **Cloudflare R2** (object storage with zero egress fees, free tier) as the reliable image CDN cache synced from Google Drive.
    - **Cloudflare KV** (optional) for fast cached product catalog reads.
- Evaluate and document any secondary commercial-compatible alternatives (e.g., self-hosted Coolify/VPS or Netlify paid tiers) in `docs/architecture.md`, justifying why Cloudflare Workers + D1 + R2 is the optimal low-cost commercial foundation.

### Data, Storage & Analytics
- **Google Sheets API** (server-side Service Account) as primary product source of truth.
- **Google Drive API** (server-side Service Account) for source product images.
- **Cloudflare R2** (or authenticated server-side image proxy with immutable cache headers if R2 is not yet configured) for reliable, fast image delivery. Never rely on fragile Google Drive public sharing URLs.
- **Cloudflare D1 / Drizzle ORM (or Prisma/SQLite in local dev)** for outbound click tracking, sync history, and non-PII geo analytics.
- **Google Analytics 4 (GA4)** with consent-aware loading for visitor analytics.
- Never expose Google Service Account keys, private env vars, or database credentials to the client.

---

## 3. GOOGLE DRIVE + GOOGLE SHEETS PRODUCT MANAGEMENT
### Required Google Drive Structure
```text
Amazon Affiliate Store/
├── Images/
│   ├── glass-air-fryer.jpg
│   ├── ninja-blender.jpg
│   ├── wireless-headphones.jpg
│   └── smart-camera.jpg
└── Products (Google Sheet)
```

### Primary Google Sheet Columns (Simple to Maintain)
1. `Product Name`
2. `Image Filename`
3. `Category`
4. `Affiliate Link`
5. `Description`
6. `SEO Title`
7. `SEO Description`
8. `Keywords`
9. `Published` (`TRUE` / `FALSE`)
10. `Last Updated`

Optional supported columns (auto-detected if present): `Brand`, `Subcategory`, `Featured`, `Additional Images`, `Theme Override`, `Key Features`, `Pros`, `Cons`.

### Synchronization Engine Requirements
1. Fetch rows from Google Sheets via server-side Service Account.
2. Match `Image Filename` against files in the Google Drive `Images/` folder.
3. Sync/mirror matched images to Cloudflare R2 (or serve via cached `/api/images/[fileId]` proxy) with WebP/AVIF optimization and `next/image` compatibility.
4. Validate all required fields (non-empty title, valid Amazon affiliate URL domain/tag, valid slug).
5. Exclude unpublished products (`Published !== TRUE`).
6. Automatically generate stable `product_id` and URL-safe `slug`.
7. Detect updated products via `Last Updated` / content hash diffing and revalidate affected routes.
8. Handle missing or deleted images gracefully with a themed placeholder and flag them in Admin Diagnostics.
9. Cache catalog data with stale-while-revalidate and on-demand cache invalidation.
10. Support both **scheduled sync** (Cloudflare Cron Trigger) and **manual one-click sync** + secure webhook endpoint (`/api/admin/sync`) from the Admin Dashboard.

---

## 4. CATEGORY-DIVERSE DESIGN SYSTEM & USER EXPERIENCE
Build a bespoke, editorial-grade product discovery experience that never looks AI-generated. Implement the full **Multi-Theme Registry** defined in **Part 2** of this document:

- **Global Editorial Shell** (Homepage, `/best/*`, `/blog/*`, Legal): Warm editorial catalog aesthetic, **Cabinet Grotesk + Satoshi** (Fontshare), **Mesh Drift** subtle shader hero, **Morph Navbar**, **Pour** liquid-ink filter pills, **Wordmark Bleed** structured footer.
- **Kitchen (`/category/kitchen`) — "Warm Culinary Atelier"**: Warm linen/cream, terracotta, espresso, herb sage; **Boska + General Sans**; **Rust Mesh** shader; **Kiln** expanding cards & **Hover List** editor picks; warm tactile **Call-to-Buy** buttons.
- **Electronics (`/category/electronics`) — "Obsidian Precision Hardware"**: Deep obsidian, brushed silver, electric cyan/cobalt, 1px hairline grids; **Clash Display + Switzer**; **Cobalt Chrome** / **Hex Scan** shader; **Holo Card** tilt-glare product slabs & **Glass Tabs**; luminous **Glow Ring** dark CTAs.
- **Home (`/category/home`) — "Nordic Architectural Calm"**: Alabaster/oat, raw clay, muted sage, slate charcoal; **Zodiak + Plus Jakarta Sans**; **Sage Mesh** shader; **Blueprint** detail-peel cards & **Spotlight Carousel**; minimalist architectural CTAs.
- **Fitness (`/category/fitness`) — "Kinetic Performance Studio"**: Carbon charcoal, chalk white, signal-orange / acid-lime energy; **Tanker + Supreme**; **Contour** topographic shader; **Stack Slider** & **Relay** kinetic buttons; high-contrast sport CTAs.
- **Extensible Fallback Preset**: Any new category added in Google Sheets automatically receives a clean, accessible editorial theme via `src/lib/themes/registry.ts`.

### Performance & Accessibility Guardrails for Rich Motion/Shaders
- Every WebGL/Canvas shader background MUST pause automatically when scrolled out of view (`IntersectionObserver`), degrade gracefully to a lightweight CSS mesh gradient on low-power devices or when `prefers-reduced-motion: reduce` is enabled, and never block First Contentful Paint (FCP) or Largest Contentful Paint (LCP).
- Maintain WCAG AA (≥ 4.5:1) text contrast across every single category theme (both light and dark themes).
- All outbound affiliate links use `rel="sponsored nofollow noopener"` and route cleanly through `/out/[slug]`.

### Core Pages
- **Homepage (`/`)**: Morph Navbar, global search, editorial hero, **Expanded Category Showcase** (previewing each category's distinct theme), trending & recently added products, featured buying guides, Amazon affiliate disclosure, and Wordmark Bleed footer.
- **Category Pages (`/category/[slug]`)**: Theme-switched wrapper (`data-theme={category}`), category hero with signature shader, editorial intro, search/filter bar, themed product grid, related buying guides, category SEO metadata, and category-matched footer accent.
- **Product Pages (`/products/[slug]`)**: Inherits its parent category's theme tokens; displays high-res image, verified description, key features, grounded pros/cons (only where supported), prominent themed **View on Amazon** CTA + inline affiliate disclosure, related products, and related buying guides. **Never fabricate prices, live stock, star ratings, or customer reviews.**

---

## 5. SEO — A MAJOR PRIORITY
Implement complete technical SEO from day one:
- SSR/ISR for all catalog, category, product, and guide pages.
- Clean URL architecture: `/`, `/category/[slug]`, `/products/[slug]`, `/best/[slug]`, `/blog/[slug]`, `/about`, `/contact`, `/privacy-policy`, `/affiliate-disclosure`.
- Dynamic unique `<title>`, meta descriptions, canonical URLs, Open Graph, and Twitter/X cards.
- Dynamic `sitemap.xml` and `robots.txt` (strictly `Disallow: /admin`, `/api/`, `/out/` and `noindex, nofollow` headers on admin/private routes).
- Breadcrumb navigation + Schema.org JSON-LD (`Organization`, `WebSite` with SearchAction, `BreadcrumbList`, `Article`, and `Product` only where eligible and accurate — never inject fabricated `offers.price` or `aggregateRating`).
- Semantic HTML, descriptive image `alt` text, internal cross-linking between products and `/best/` buying guides, Core Web Vitals optimization (LCP < 2.5s, CLS < 0.1, INP < 200ms).
- Documentation for Google Search Console, GA4, and sitemap submission.

---

## 6. AMAZON ASSOCIATES COMPLIANCE
Strictly enforce Amazon Associates Operating Agreement & Program Policies:
- **Mandatory Disclosure:** Prominently display *"As an Amazon Associate I earn from qualifying purchases."* in the sitewide footer, `/affiliate-disclosure`, and contextual disclosures near affiliate CTAs and buying guides.
- **Image Compliance:** Never scrape Amazon product images. Support original photography, properly licensed imagery stored in Google Drive, or official Amazon PA-API / Creators API image delivery where eligible.
- **No Unauthorized Data:** Never display scraped or hardcoded Amazon prices, availability, star ratings, or reviews. If PA-API is added later, enforce its exact caching, timestamp, and attribution rules.
- **Promotional Properties Manager:** Admin settings panel to record declared properties (Website URL, Facebook Page, Pinterest, YouTube, etc.) with clear notes that platform eligibility varies by Amazon marketplace.
- **Compliance Checklist:** Interactive checklist in `/admin/compliance` separating mandatory requirements from best-practice recommendations. Never promise Amazon approval.

---

## 7. PRIVATE ANALYTICS & ADMIN DASHBOARD (`/admin/*`)
Protected by secure authentication (e.g., Auth.js / signed HTTP-only session cookie with bcrypt/scrypt password hash or passkey, rate-limited login, zero public data leakage).

### Analytics Capabilities
1. **GA4 Visitor Overview:** Total visitors, unique users, page views, sessions, new vs. returning, traffic sources (Organic, Referral, Social), device types, top landing pages.
2. **Privacy-Conscious Geographic Analytics:** Uses Cloudflare's native edge geo headers (`cf-ipcountry`, `cf-ipcity`, `cf-region`) — **zero third-party IP lookup fees and zero raw IP storage**. Explicitly labels city-level geolocation as approximate.
3. **Secure Outbound Click Tracking (`/out/[slug]`):**
   - Validates `slug` against synced catalog (strict allowlist; zero open redirects).
   - Filters known bots/crawlers and applies rate limiting.
   - Logs `{ product_id, slug, category, timestamp, country, city, device_type, referrer_domain, anonymous_session_hash }` to D1.
   - Issues `302` redirect with `Referrer-Policy: no-referrer-when-downgrade` and `X-Robots-Tag: noindex, nofollow`.
4. **Product & Category Performance:** Most viewed, most clicked, CTR, high-view/low-click diagnostics, top categories, country breakdown, date filters (Today, 7d, 30d, 90d, Custom), and CSV export.
5. **Explicit Amazon Reporting Distinction Banner:** Clearly states that internal click tracking measures outbound clicks only—actual qualifying purchases and commissions come exclusively from Amazon Associates reporting.

### Admin Sections (Inspired by Scrolltide's Commerce Analytics & Sunroom UI)
1. Overview | 2. Products | 3. Categories & Themes | 4. Google Sheets Sync | 5. Analytics | 6. Geo Analytics | 7. Product Performance | 8. SEO Manager | 9. Amazon Compliance Checklist | 10. Settings (Promotional Properties & Privacy Controls).

---

## 8. AI AUTOMATION — FUTURE-READY MODULAR ARCHITECTURE
Do not require paid AI APIs for core operation. Create a clean provider abstraction (`src/lib/ai/provider.ts`) supporting pluggable Gemini or Claude adapters later for:
- Trending product & niche research workflows.
- Original product description & buying guide draft generation (saved as `DRAFT` requiring human admin approval before publishing).
- SEO title/meta suggestions, related product pairing, and social post drafts.
- Staging approved entries back to Google Sheets.

---

## 9. DEVELOPMENT RULES & FINAL DELIVERABLES
1. Build real, working code—no static mockups, no fabricated API results, no hardcoded fake products in production (clearly isolate demo seed data behind `DEMO_MODE=true`).
2. Follow `plan.md` strictly: inspect workspace first, check off milestones as verified, and preserve resume state at every step.
3. Deliver complete source code, Google Drive + Sheets sync engine, 5-theme design system, SEO suite, `/out/[slug]` click tracker, D1 geo analytics, private Admin Dashboard, Amazon compliance checklist, `.env.example`, testing report, and full setup/deployment documentation.

---

# PART 2: CURATED 6-SITE DESIGN SYSTEM & COPY-PASTE DESIGN PROMPTS

All visual references below were researched directly across the 6 curated design libraries:
- **Layouts, Motion & UI Screens:** [Scrolltide](https://scrolltide.co)
- **Interactive Micro-Components:** [Scrolltide Components](https://scrolltide.co/components)
- **GPU Hero Shaders:** [Scrolltide Shaders](https://scrolltide.co/shaders)
- **Commercial-Free Typography:** [Fontshare](https://www.fontshare.com/pairs)
- **High-Converting CTAs:** [CTA.gallery](https://cta.gallery)
- **Footer Architecture:** [Footer Design](https://footer.design)

## Master Category Theme Matrix

| Route / Scope | Theme Identity | Color System (Bg / Surface / Text / Accent) | Fontshare Pairing (Display + Body) | Scrolltide Hero Shader | Scrolltide Component Motifs | CTA.gallery Style | Footer.design Style |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Global Shell** (`/`, `/best`, `/blog`) | Editorial Luxury Discovery | `#FAF9F6` / `#FFFFFF` / `#141413` / `#1D4ED8` | **Cabinet Grotesk** + **Satoshi** | **Mesh Drift** (calm dithered pastel) | **Morph Navbar**, **Expanded Cards**, **Pour** filter pills | Tactile high-contrast pill (*Aya*, *plnty*) | **Wordmark Bleed** + 4-col grid (*TerraFirma*) |
| **Kitchen** (`/category/kitchen`) | Warm Culinary Atelier | `#FAF6F0` / `#F3ECE1` / `#231A15` / `#B84A27` + `#5A7258` | **Boska** + **General Sans** | **Rust Mesh** / **Mocha Mesh** | **Kiln** spring cards, **Hover List**, **Fullstop** button | Warm culinary pill (*Eatsnackish*, *Northeasttomato*) | Warm tactile editorial (*Sienna Bridge* / *Radish*) |
| **Electronics** (`/category/electronics`) | Obsidian Precision Hardware | `#090B10` / `#121622` / `#F1F5F9` / `#38BDF8` + `#6366F1` | **Clash Display** + **Switzer** | **Cobalt Chrome** / **Hex Scan** | **Holo Card** tilt glare, **Signal** spec cards, **Glass Tabs** | Luminous dark-mode ring (*Native Security*, *Draftr*, **Glow Ring**) | Dark technical grid (*Baseten*, *Inferact*, *Nocturna*) |
| **Home** (`/category/home`) | Nordic Architectural Calm | `#F4F2EE` / `#FFFFFF` / `#1F2421` / `#6B7F6E` + `#C7A98D` | **Zodiak** + **Plus Jakarta Sans** | **Sage Mesh** / **Mint Haze** | **Blueprint** corner-peel, **Spotlight Carousel**, **Card Bookmark** | Minimalist hairline-to-solid (*Kronborg*, *Numa*) | Architectural card grid (*Tactile UI*, *Vansita*, *Dune Card*) |
| **Fitness** (`/category/fitness`) | Kinetic Performance Studio | `#111315` / `#1B1F24` / `#F8FAFC` / `#FF4D1A` + `#B6F500` | **Tanker** + **Supreme** | **Contour** (dark topo + signal orange) | **Stack Slider**, **Relay** kinetic button, **Volta** spec ring | High-energy kinetic fill (*Overtake*, *Kraftline*) | Bold large-type graphic (*Scootch*, *Jimmy ZZ*) |
| **Admin** (`/admin/*`) | Precision Commerce Console | `#F8FAFC` / `#FFFFFF` / `#0F172A` / `#2563EB` | **General Sans** + **Satoshi** | None (0ms pure UI speed) | **Commerce Analytics** & **Sunroom** dashboard layout | Clean utility buttons | Compact utility status bar |

---

## Copy-Paste Design Prompts (Feed Directly Into Your AI Coding Agent)

### Design Prompt 1 — Global Design Token System, Morph Navbar & Editorial Homepage
> **Paste this prompt when building the Global Shell & Theme Engine:**
>
> Build the global design system and homepage for our Amazon Affiliate Product Discovery platform in Next.js App Router + Tailwind CSS + Framer Motion.
> - **Theme Architecture:** Create `src/lib/themes/registry.ts` defining CSS custom properties (`--bg`, `--surface`, `--surface-elevated`, `--text-primary`, `--text-muted`, `--border`, `--accent`, `--accent-fg`, `--font-display`, `--font-body`, `--radius-card`, `--radius-cta`) applied via `data-theme="global | kitchen | electronics | home | fitness"` on the route wrapper so every category feels like its own boutique publication while sharing one clean codebase.
> - **Typography (Fontshare):** Load **Cabinet Grotesk** (display/headings) and **Satoshi** (body/UI) for the global storefront with `font-display: swap`.
> - **Navigation (Scrolltide `Morph Navbar`):** Build a floating dark-pill header centered at the top on desktop (collapsing cleanly on mobile) that smoothly resizes into a unified morphing dropdown panel when hovering/clicking "Categories", showing live mini theme swatches for Kitchen, Electronics, Home, and Fitness, alongside an instant keyboard-accessible search trigger (`⌘K`).
> - **Hero Section (Scrolltide `Mesh Drift` Shader):** Implement a lightweight, GPU-friendly canvas/WebGL `Mesh Drift` pastel-dithered background behind a sharp editorial headline, subtitle, and instant product search bar. Automatically pause the shader when off-screen via `IntersectionObserver` and fall back to a static CSS gradient under `prefers-reduced-motion`.
> - **Category Showcase (Scrolltide `Expanded Cards`):** Display our 4 primary categories as a horizontal rail of tall themed cards; hovering or focusing a card smoothly widens it to reveal its category tagline and CTA while siblings narrow cleanly without text re-wrapping.
> - **Filter Bar (Scrolltide `Pour`):** For trending and recently added products, build tactile filter pills where selecting a category smoothly fills the active pill and updates the result count.
> - **Footer (Footer.design `TerraFirma` + Scrolltide `Wordmark Bleed`):** Build a high-trust 4-column footer (Categories, Buying Guides, Company, Legal) with a prominent Amazon Associates disclosure banner (*"As an Amazon Associate I earn from qualifying purchases."*) and an oversized edge-to-edge brand wordmark across the bottom.

---

### Design Prompt 2 — Category Theme: Kitchen (`/category/kitchen` — Warm Culinary Atelier)
> **Paste this prompt when styling the Kitchen category and Kitchen product pages:**
>
> Implement the `data-theme="kitchen"` visual experience for `/category/kitchen` and Kitchen product pages, inspired by editorial test-kitchen publications and artisan cookware catalogs.
> - **Palette:** Warm linen background (`#FAF6F0`), toasted parchment cards (`#F3ECE1`), roasted espresso typography (`#231A15`), terracotta primary accent (`#B84A27`), and culinary herb sage secondary accent (`#5A7258`). Ensure ≥4.5:1 contrast on all labels.
> - **Typography (Fontshare):** **Boska** (expressive editorial serif) for H1/H2 headlines paired with **General Sans** for descriptions, specs, and filters.
> - **Hero Background (Scrolltide `Rust Mesh` Shader):** Warm terracotta, burnt sienna, and sand-cream slow-drifting shader behind a magazine-style category intro and quick subcategory pills (Air Fryers, Blenders, Espresso, Prep Tools).
> - **Signature Components:**
>   - Use a Scrolltide **Kiln**-inspired spring-expanding strip at the top for "Editor's Top 3 Kitchen Picks".
>   - Use a Scrolltide **Hover List** layout for the related Kitchen Buying Guides section (numbered guide rows that darken slightly and reveal a tilted editorial preview on hover).
>   - Product cards feature generous warm borders, subtle paper-grain elevation, and a **Fullstop**-inspired CTA pill ("View on Amazon.") whose accent dot floods across the button smoothly on hover (styled after *Eatsnackish* & *Northeasttomato* on CTA.gallery).
> - **Footer Accent:** Warm espresso-on-parchment editorial footer strip (`Sienna Bridge` mood) with a clear affiliate disclosure right above the bottom links.

---

### Design Prompt 3 — Category Theme: Electronics (`/category/electronics` — Obsidian Precision Hardware)
> **Paste this prompt when styling the Electronics category and Electronics product pages:**
>
> Implement the `data-theme="electronics"` visual experience for `/category/electronics` and Electronics product pages, evoking a precision industrial-design hardware lab.
> - **Palette:** Deep obsidian canvas (`#090B10`), elevated slate-glass cards (`#121622`) with `1px solid rgba(255,255,255,0.08)` hairlines, crisp silver-white text (`#F1F5F9`), muted steel captions (`#94A3B8`), and electric cyan/cobalt accents (`#38BDF8` / `#2563EB`).
> - **Typography (Fontshare):** **Clash Display** (sharp geometric display) for headlines paired with **Switzer** (precision neo-grotesk) for body text and tabular monospace numerals for technical specs.
> - **Hero Background (Scrolltide `Cobalt Chrome` / `Hex Scan` Shader):** Cold liquid anodized blue metal or subtle cobalt honeycomb scan shader running at 60fps behind a technical hero header, pausing when out of viewport.
> - **Signature Components:**
>   - **Subcategory Switcher (Scrolltide `Glass Tabs`):** Translucent liquid-glass pill indicator that smoothly slides and bends across tabs (All Tech, Audio, Smart Home, Cameras, Desk Gear).
>   - **Product Cards (Scrolltide `Holo Card`):** Dark acrylic-framed product cards with subtle pointer-reactive specular edge glare and crisp 1px metallic borders—keeping the product photo clean and unobstructed.
>   - **Buying Guide Callouts (Scrolltide `Signal`):** Dark precision feature cards with subtle crosshair corner markers.
>   - **CTA Button (CTA.gallery *Native Security* + Scrolltide `Glow Ring Button`):** High-contrast pill button with a subtle orbiting cyan-cobalt light ring on hover for "View on Amazon →".
> - **Footer Accent:** Dark technical grid footer inspired by *Baseten* and *Inferact* on Footer.design.

---

### Design Prompt 4 — Category Theme: Home (`/category/home` — Nordic Architectural Calm)
> **Paste this prompt when styling the Home category and Home product pages:**
>
> Implement the `data-theme="home"` visual experience for `/category/home` and Home product pages, evoking Scandinavian interior architecture and quiet luxury living.
> - **Palette:** Soft alabaster/oat background (`#F4F2EE`), pure matte white cards (`#FFFFFF`), deep slate charcoal text (`#1F2421`), muted sage primary accent (`#6B7F6E`), and warm raw clay secondary accent (`#C7A98D`).
> - **Typography (Fontshare):** **Zodiak** (sculptural modern serif) for headlines paired with **Plus Jakarta Sans** for calm, airy body copy and generous line-height (`1.65`).
> - **Hero Background (Scrolltide `Sage Mesh` Shader):** Quiet, organic sage, oat, and clay color fields breathing slowly behind a serene split editorial hero.
> - **Signature Components:**
>   - **Featured Collection Strip (Scrolltide `Spotlight Carousel`):** Framed interior-object cards in an airy horizontal rail where the active card smoothly widens its frame without distorting the product image.
>   - **Product Cards (Scrolltide `Card Bookmark` + `Blueprint` detail peek):** Clean architectural cards with generous negative space, subtle notched category tags, and a gentle corner-reveal micro-interaction on hover showing key material/room notes.
>   - **CTA Button (CTA.gallery *Kronborg* & *Numa*):** Refined 1px charcoal-outlined button that transitions smoothly to solid muted sage with white text on hover ("View on Amazon →").
> - **Footer Accent:** Calm, card-framed architectural footer inspired by *Tactile UI* and *Vansita* on Footer.design.

---

### Design Prompt 5 — Category Theme: Fitness (`/category/fitness` — Kinetic Performance Studio)
> **Paste this prompt when styling the Fitness category and Fitness product pages:**
>
> Implement the `data-theme="fitness"` visual experience for `/category/fitness` and Fitness product pages, built with kinetic athletic energy and bold editorial contrast.
> - **Palette:** Deep carbon charcoal background (`#111315`), matte graphite cards (`#1B1F24`), chalk-white text (`#F8FAFC`), high-visibility signal-orange primary accent (`#FF4D1A`), and acid-lime highlight tags (`#B6F500` with `#111315` dark text for high contrast).
> - **Typography (Fontshare):** **Tanker** (condensed high-impact athletic display) for uppercase section headlines paired with **Supreme** for crisp, punchy body copy and quick-scan bullet points.
> - **Hero Background (Scrolltide `Contour` Shader):** Shifting dark topographic elevation lines with every fifth contour glowing in signal orange (`#FF4D1A`), evoking trail elevation, endurance, and training metrics.
> - **Signature Components:**
>   - **Training Focus Strip (Scrolltide `Stack Slider`):** Bold kinetic category/goal switcher (Strength, Cardio, Recovery, Wearables) with oversized background typography.
>   - **Product Cards:** Angular, high-contrast cards with crisp `2px` active border highlights, bold uppercase category badges, and zero visual clutter.
>   - **CTA Button (CTA.gallery *Overtake* + Scrolltide `Relay`):** High-energy signal-orange button with crisp snap-arrow motion and tactile press feedback ("View on Amazon →").
> - **Footer Accent:** Bold, oversized typographic footer inspired by *Scootch* and *Jimmy ZZ* on Footer.design.

---

### Design Prompt 6 — Individual Product Page & Compliant Affiliate CTA System
> **Paste this prompt when building `/products/[slug]`:**
>
> Build the individual product detail page (`/products/[slug]`) so it automatically adopts its parent category's `data-theme` (Kitchen, Electronics, Home, Fitness, or Global fallback).
> - **Layout:** 2-column above-the-fold split (high-res gallery on the left with clean zoom lightbox; breadcrumb, brand tag, H1 product title, concise value summary, primary themed **View on Amazon** CTA routed through `/out/[slug]` with `rel="sponsored nofollow noopener"`, and a clear micro-disclosure directly beneath the button).
> - **Below the Fold:** Structured editorial tabs/sections for Overview, Verified Key Features, Balanced Pros & Cons (only rendered when populated in Sheet/CMS — never fabricated), Related Buying Guides, and Related Products in the same category theme.
> - **Compliance Lock:** Zero hardcoded prices, zero fake star ratings, zero scraped Amazon review counts.

---

### Design Prompt 7 — Private Admin & Analytics Dashboard (`/admin/*`)
> **Paste this prompt when building the protected Admin Console:**
>
> Build the private `/admin` dashboard inspired by Scrolltide's **Commerce Analytics** and **Sunroom** UI screens.
> - **Aesthetic:** Crisp neutral workspace (`#F8FAFC` background, `#FFFFFF` cards, `1px solid #E2E8F0` borders, **General Sans + Satoshi** typography, zero shaders for instant responsiveness).
> - **Layout:** Collapsible left sidebar (Overview, Products, Categories & Themes, Google Sheets Sync, Analytics, Geo Analytics, Product Performance, SEO, Amazon Compliance, Settings) + top bar with date-range filter (Today, 7d, 30d, 90d, Custom), manual **"Sync Google Sheets Now"** button (using a Scrolltide **Relay**-style sync progress micro-animation), and CSV export trigger.
> - **Clarity Banner:** Display a persistent, subtle info banner on Analytics views clarifying that internal metrics track outbound affiliate clicks and approximate edge geolocation only, while verified purchases and commissions are reported in Amazon Associates Central.
