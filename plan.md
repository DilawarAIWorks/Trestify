# Project Execution Plan & Resumable Milestone Tracker (`plan.md`)

> **How to Use This File (AI Agent & Developer Resume Protocol):**
> 1. **Before doing any work**, read the **Resume & Handoff State** table below and locate the first unchecked `- [ ]` milestone.
> 2. **Verify** that files from the last `[x]` milestone exist in the workspace so nothing is duplicated or overwritten.
> 3. **After completing and verifying each milestone**, mark it `- [x]`, update the **Resume & Handoff State** table, and append a row to the **Checkpoint Log**.
> 4. **If interrupted** (rate limit, timeout, crash, or new chat session), resume directly from the `Next Action` listed below.

> **Status convention:** Implementation milestones are checked when the files and wiring exist and have been manually reviewed. Verification gates remain unchecked until the command or browser check has actually produced a passing result. No gate is marked complete on assumption.

---

## Resume & Handoff State

| Field | Current Value |
| :--- | :--- |
| **Project Status** | Live at https://trestify-store.vercel.app with 24 published products. GitHub main 2a7c5ff deployed via pull request 1. |
| **Current Phase** | Phase 7–8 verification and deployment readiness |
| **Last Completed Milestone** | M8.1 production build and Worker bundle verification. |
| **Next Action** | Verify keyboard and animation changes in production. Address persistent admin storage and monitor automatic sync runs. |
| **Active Blockers** | Persistent analytics and admin settings storage on Vercel remains open. |
| **Last Verified Build / Test** | 13 December 2026 PKT. 64 tests passed. Local production render checked 35 sitemap pages and 22 redirect destinations. Live checks confirmed all 22 product pages, images and disclosed links. |

---

## Phase 0 — Workspace Inspection & Foundation
- [x] **M0.1 Workspace Audit:** Inspect existing directory structure, `package.json`, `.env*`, and git status; preserve any working code. Workspace contained only `plan.md` and the brief; no existing application code to preserve.
- [x] **M0.2 Architecture & Hosting Spec:** Write `docs/architecture.md` documenting Next.js App Router on **Cloudflare Workers (`@opennextjs/cloudflare`) + D1 + R2** (commercial-safe free tier vs. Vercel Hobby non-commercial restriction), data models, API contracts, and caching strategy.
- [x] **M0.3 Project Scaffold:** Initialize Next.js (App Router, TypeScript strict, Tailwind CSS, Framer Motion, ESLint) and configure Cloudflare Workers adapter (`wrangler.jsonc` / `open-next.config.ts`). The installed dependencies were used for local verification.
- [x] **M0.4 Environment Template:** Create `.env.example` covering Google Service Account, Sheet ID, Drive Folder ID, R2/D1 bindings, Admin Auth secret/hash, GA4 ID, `DEMO_MODE`, and site URL.
- [x] **M0.5 Verification Gate 0:** TypeScript and the Next.js production build passed.

---

## Phase 1 — Core Data Model, Database & Theme Registry
- [x] **M1.1 Domain Types & Validation:** Create `src/types/product.ts`, `src/types/analytics.ts`, and Zod schemas validating Google Sheet rows, Amazon affiliate URLs, and slug generation.
- [x] **M1.2 Database Schema (D1 / SQLite):** Define schema & migrations for `products_cache`, `sync_runs`, `click_events`, `view_events`, `admin_settings`, and `compliance_checklist` (zero raw IP storage).
- [x] **M1.3 Multi-Theme Design Registry:** Build `src/lib/themes/registry.ts` + CSS custom properties (`data-theme="global | kitchen | electronics | home | fitness | editorial"`) with WCAG ≥4.5:1 reviewed palettes, Fontshare font variables, and fallback theme mapping for new categories.
- [x] **M1.4 Fontshare & Shader Engine:** Configure commercial-free Fontshare fonts (**Cabinet Grotesk + Satoshi**, **Boska + General Sans**, **Clash Display + Switzer**, **Zodiak + Plus Jakarta Sans**, **Tanker + Supreme**) with `font-display: swap`, plus a reusable `<ShaderBackdrop>` component with `IntersectionObserver` auto-pause and `prefers-reduced-motion` CSS fallback.
- [x] **M1.5 Demo Seed Mode:** Create clearly isolated `DEMO_MODE=true` sample dataset (Kitchen, Electronics, Home, Fitness) with non-fabricated placeholder copy for local testing before live Sheets credentials are connected.
- [x] **M1.6 Verification Gate 1:** The local D1 ledger records 0001_init.sql and the theme tests passed.

---

## Phase 2 — Google Drive + Google Sheets Synchronization Engine
- [x] **M2.1 Google Auth Client:** Implement server-side Google Service Account client (`src/lib/google/auth.ts`) with strict server-only guards and graceful error handling when credentials are missing.
- [x] **M2.2 Google Sheets Reader:** Implement `src/lib/google/sheets.ts` to fetch all 10 required columns + optional columns, normalize rows, validate affiliate URLs, filter `Published === TRUE`, and detect diffs via `Last Updated` / hash.
- [x] **M2.3 Google Drive Image Matcher & CDN Pipeline:** Implement `src/lib/google/drive.ts` to index the images folder, match `Image Filename`, serve cached images through Cloudflare R2 with a Drive-backed proxy `/api/images/[fileId]`, and log missing/deleted images without crashing storefront pages.
- [x] **M2.4 Sync Orchestrator & Caching:** Build `src/lib/sync/engine.ts` with idempotent replacement, route revalidation (`revalidatePath`), sync run logging, Cloudflare Cron Trigger endpoint `POST /api/cron/sync`, and protected manual endpoint `POST /api/admin/sync`.
- [x] **M2.5 Verification Gate 2:** Automated Google-source tests passed with mocked Sheets and Drive responses.

---

## Phase 3 — Category-Diverse Storefront UI & Core Pages
- [x] **M3.1 Global Shell & Navigation:** Build the morphing desktop shop dropdown with category swatches, mobile drawer, `⌘K` search modal, and footer wordmark with permanent Amazon Associates disclosure.
- [x] **M3.2 Editorial Homepage (`/`):** Implement the shader hero, instant search, four-category theme preview rail, filter bar, trending/recent product grids, and featured buying guides.
- [x] **M3.3 Category Theme 1 — Kitchen (`/category/kitchen`):** Apply `data-theme="kitchen"` (**Boska + General Sans**, rust shader, warm terracotta CTA treatment).
- [x] **M3.4 Category Theme 2 — Electronics (`/category/electronics`):** Apply `data-theme="electronics"` (**Clash Display + Switzer**, cobalt/dark shader, glass/signal treatments, high-contrast CTAs).
- [x] **M3.5 Category Theme 3 — Home (`/category/home`):** Apply `data-theme="home"` (**Zodiak + Plus Jakarta Sans**, sage shader, architectural hairline surfaces).
- [x] **M3.6 Category Theme 4 — Fitness (`/category/fitness`):** Apply `data-theme="fitness"` (**Tanker + Supreme**, contour shader, bold high-contrast CTAs).
- [x] **M3.7 Individual Product Pages (`/products/[slug]`):** Inherit the parent category theme; render gallery, verified description, key features, grounded pros/cons, compliant `/out/[slug]` CTA (`rel="sponsored nofollow noopener"`), inline disclosure, and related items.
- [x] **M3.8 Editorial & Legal Pages:** Build `/best/[slug]` buying guide template, `/blog/[slug]`, `/about`, `/contact`, `/privacy-policy`, and `/affiliate-disclosure`.
- [ ] **M3.9 Verification Gate 3:** Verify mobile responsiveness (375px, 768px, 1440px), keyboard accessibility, contrast ratios, and `prefers-reduced-motion` across all themes. Layout checks passed at all three widths. Lighthouse homepage accessibility scored 100. Complete manual theme checks.

---

## Phase 4 — Technical SEO & Structured Data
- [x] **M4.1 Metadata Engine:** Implement `generateMetadata` across homepage, categories, products, buying guides, and blog posts (unique title, description, canonical URL, Open Graph, Twitter/X cards).
- [x] **M4.2 Crawlability & Directives:** Implement dynamic `app/sitemap.ts` and `app/robots.ts` (blocking `/admin`, `/api`, `/out`, `/search`), plus `X-Robots-Tag: noindex, nofollow` middleware for private/redirect routes.
- [x] **M4.3 Schema.org JSON-LD:** Add validated JSON-LD builders for `Organization`, `WebSite`, `BreadcrumbList`, `Article`, and eligible `Product` markup (strictly zero fabricated prices, availability, or ratings).
- [x] **M4.4 Internal Linking & Core Web Vitals:** Add breadcrumb UI, cross-links between `/products/` and `/best/` guides, sized images/lazy loading, and a not-found page with recovery links.
- [x] **M4.5 Verification Gate 4:** Rendered demo audit passed across 35 sitemap URLs.

---

## Phase 5 — Click Tracking, Geo Analytics & Private Admin Dashboard
- [x] **M5.1 Secure Outbound Redirect (`/out/[slug]`):** Implement allowlist-only redirect lookup, tag re-validation, bot filtering, rate limiting, D1 click event recording (approximate country/region/city from Cloudflare edge headers, anonymous session hash), and `302` redirect.
- [x] **M5.2 GA4 & Privacy Controls:** Integrate consent-aware Google Analytics 4 script, opt-out controls, and owner-managed retention settings.
- [x] **M5.3 Admin Authentication:** Implement secure login (`/admin/login`), HTTP-only signed session cookies, PBKDF2 password hashing, login rate limiting, and middleware protection for all `/admin/*` and `/api/admin/*` routes.
- [x] **M5.4 Admin Dashboard UI (`/admin/*`):** Build all 10 sections: Overview, Products, Categories & Themes, Google Sheets Sync, Visitor Analytics, Geographic Analytics, Product Performance, SEO Manager, Amazon Compliance Checklist, and Settings.
- [x] **M5.5 Reporting & Filters:** Add date filters (Today, 7d, 30d, 90d, Custom), category filters, CSV export endpoint, and the explicit disclaimer banner distinguishing outbound clicks from Amazon purchases/commissions.
- [x] **M5.6 Verification Gate 5:** OpenCode preview verified the unauthenticated admin redirect and API rejection. Redirect and attribution tests passed.

---

## Phase 6 — Amazon Associates Compliance & AI Automation Hooks
- [x] **M6.1 Compliance Audit & UI:** Verify sitewide & near-CTA disclosures (*"As an Amazon Associate I earn from qualifying purchases."*), zero scraped Amazon images/prices/ratings, and promotional property manager in `/admin/settings`.
- [x] **M6.2 Interactive Compliance Checklist:** Populate `/admin/compliance` separating mandatory Amazon Associates requirements from best-practice recommendations.
- [x] **M6.3 Modular AI Provider Layer (Future-Ready):** Create `src/lib/ai/provider.ts` interface + stubbed Gemini/Claude adapters and human-approval draft workflow (disabled by default; zero paid API required).
- [x] **M6.4 Verification Gate 6:** Rendered demo audit verified 32 affiliate links and their page disclosures.

---

## Phase 7 — End-to-End Testing & Quality Assurance
- [x] **M7.1 Automated Test Suite:** 62 tests passed across 13 files. Rendered sitemap checks also passed.
- [x] **M7.2 Error & Resilience Testing:** Mocked Sheets rate limiting preserved the catalogue and a Drive outage produced placeholders.
- [ ] **M7.3 Performance & Lighthouse Check:** Verify production bundle size, shader off-screen pausing, mobile responsiveness, and Core Web Vitals targets. Mobile LCP measured 3.5 seconds before tuning. Field data unavailable.
- [x] **M7.4 Testing Report:** Updated docs/testing-report.md with actual results and pending checks.

---

## Phase 8 — Deployment & Operational Documentation
- [x] **M8.1 Production Build Check:** The production Next.js and OpenNext Worker builds passed.
- [x] **M8.2 Setup & Operations Guides:** Complete:
  - `README.md` (local installation & demo mode)
  - `docs/google-cloud-setup.md` (Service Account, Sheets API, Drive API, folder sharing)
  - `docs/deployment-cloudflare.md` (Workers, D1, R2, Cron Trigger, custom domain, env vars)
  - `docs/seo-and-analytics-setup.md` (Google Search Console, sitemap submission, GA4)
  - `docs/ai-automation-roadmap.md` (future Gemini/Claude content & Sheets staging pipeline)
  - `docs/testing-report.md` (test inventory and pending verification)
- [ ] **M8.3 Final Handoff:** Production runs on Vercel. Google sync and contact settings verified. Performance and persistent analytics remain open.

---

## Checkpoint Log

| Date (UTC) | Milestone | Status | Key Files Created / Modified | Verification Result | Notes for Next Session |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-12-10 | Initial Plan Created | Ready | `master_prompt_and_design_prompts.md`, `plan.md` | N/A | Begin with **M0.1 Workspace Audit** |
| 2026-12-10 | M0.1–M0.4 Foundation | Implemented | `docs/architecture.md`, `package.json`, `tsconfig.json`, `tailwind.config.ts`, `next.config.ts`, `wrangler.jsonc`, `.env.example`, `migrations/0001_init.sql` | Gate 0 blocked (no shell) | Files reviewed manually; dependency install still required |
| 2026-12-10 | M1.1–M1.5 Data, themes, demo seed | Implemented | `src/types/*`, `src/lib/validation/schemas.ts`, `src/lib/themes/registry.ts`, `src/app/globals.css`, `src/components/visual/shader-backdrop.tsx`, `src/lib/data/*`, `public/demo/*` | Gate 1 blocked | Registry tests written |
| 2026-12-10 | M2.1–M2.4 Google sync | Implemented | `src/lib/google/*`, `src/lib/sync/*`, `src/lib/db/*`, `src/app/api/admin/sync/route.ts`, `src/app/api/cron/sync/route.ts`, `src/app/api/images/[fileId]/route.ts` | Gate 2 blocked | Demo sync test written |
| 2026-12-10 | M3.1–M3.8 Storefront | Implemented | `src/app/(site)/*`, `src/components/layout/*`, `src/components/product/*`, `src/components/category/*`, `src/components/content/*`, legal pages | Gate 3 blocked | Browser audit pending |
| 2026-12-10 | M4.1–M4.4 SEO | Implemented | metadata routes, `src/lib/seo/*`, `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, `manifest.ts`, `not-found.tsx`, `(site)/error.tsx` | Gate 4 blocked | JSON-LD tests written |
| 2026-12-10 | M5.1–M5.5 Tracking and admin | Implemented | `/out/[slug]`, `/api/track/view`, `src/lib/analytics/*`, admin auth, 10 admin pages, 3 admin APIs, CSV export | Gate 5 blocked | Auth/session tests written |
| 2026-12-10 | M6.1–M6.3 Compliance and AI | Implemented | `src/lib/compliance.ts`, `src/app/admin/(dashboard)/compliance/page.tsx`, `src/app/admin/(dashboard)/settings/page.tsx`, `src/lib/ai/provider.ts` | Gate 6 blocked | Manual compliance audit pending |
| 2026-12-10 | M7.1 tests and M8.2 docs | Written | `src/**/*.test.ts`, `vitest.config.ts`, `src/test/server-only.ts`, `README.md`, `docs/google-cloud-setup.md`, `docs/deployment-cloudflare.md`, `docs/seo-and-analytics-setup.md`, `docs/ai-automation-roadmap.md`, `docs/testing-report.md` | Not executed | Run `npm install && npm run typecheck && npm run test && npm run build` first |
| 2026-12-10 | Local release verification | Passed | Sync engine, redirect handler, tests and storefront audit | 62 tests, typecheck, lint, production bundle, 35 sitemap routes and 32 affiliate links | Interactive QA, Lighthouse, live Google sync and deployed smoke tests remain open |

| 2026-12-12 | Vercel catalogue recovery | Local verification passed | Vercel adapter, bundled products, navigation and editorial pages | 64 tests, 35 pages, 24 CTA links and 22 redirect destinations | Live demo still needs replacement. Verify scheduled refresh after deployment. |

| 2026-12-13 | Vercel production | Live | GitHub main 2a7c5ff | 22 products, 3 category filters, keyword search and 3 catalogue widths verified | TRESTIFY_URL set in Actions. Verify CRON_SECRET and contact address. |

| 2026-12-13 | Production refresh | Passed | Vercel HAcGg6rq9 and GitHub Actions run 49124280571 | Public email verified on Contact, Privacy and homepage. Manual dispatch of the daily sync succeeded. 22 unique products and 22 Google image routes after refresh. | Scheduled at 06:00 UTC. First automatic run after setup not yet observed. |

| 2026-12-13 | Published Pin reconciliation | Live | Google Sheets, Drive and Actions #4 | 24 unique products from 25 published Pin records. Both missing variants verified on Amazon, published and checked live. | Keep the snapshot aligned with the Sheet. |
